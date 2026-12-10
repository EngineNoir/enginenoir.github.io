/*
 * sim/fs.js: a small file system in memory, one per simulated computer.
 *
 *   const fs = new OS.sim.FileSystem(profile)
 *   fs.parse(text, cwd)      → path as a list of names, e.g. ["home", "student"]   (cwd is such a list)
 *   fs.format(path)          → "/home/student" or "C:\Users\student"
 *   fs.node(path)            → the file or folder, or null
 *   fs.list(path)            → the entries of a folder, sorted (folders first)
 *   fs.mkdir / write / read / remove / copy / move     throw an FsError when something is wrong
 *   fs.isHidden(entry, forFileManager)
 *
 * The rules come from the profile: the separator, whether names are case-sensitive, which folders
 * are read-only without admin rights, and which names are hidden.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  class FsError extends Error {
    constructor(code, path) {
      super(code);
      this.code = code; // ENOENT, EEXIST, ENOTDIR, EISDIR, EACCES, ENOTEMPTY, EINVAL
      this.path = path;
    }
  }

  function build(tree, parent) {
    const dir = { type: "dir", name: parent ? null : "", children: [], parent: parent || null, modified: 0 };
    for (const [name, value] of Object.entries(tree)) {
      const child = typeof value === "string" ? { type: "file", name, content: value, parent: dir, modified: 0 } : Object.assign(build(value, dir), { name });
      dir.children.push(child);
    }
    return dir;
  }

  class FileSystem {
    constructor(profile) {
      this.p = profile;
      this.sep = profile.fs.sep;
      this.windows = profile.fs.sep === "\\";
      this.caseSensitive = profile.fs.caseSensitive;
      this.root = build(profile.tree, null);
      this.home = this.parse(profile.fs.home, []);
      this.clock = 1;
    }

    same(a, b) {
      return this.caseSensitive ? a === b : a.toLowerCase() === b.toLowerCase();
    }

    /* "Documents/../Pictures", "~/x", "/etc", "C:\Users", "\Windows" → a list of names */
    parse(text, cwd) {
      let s = String(text == null ? "" : text).trim();
      if (this.windows) s = s.replace(/\//g, "\\");
      let parts;
      let base;
      if (s === "~" || s.startsWith("~" + this.sep) || s.startsWith("~/")) {
        base = this.home.slice();
        s = s.slice(1);
      } else if (this.windows && /^[a-z]:/i.test(s)) {
        if (s[0].toUpperCase() !== "C") throw new FsError("ENODRIVE", s);
        base = [];
        s = s.slice(2);
      } else if (s.startsWith(this.sep)) base = [];
      else base = (cwd || this.home).slice();
      parts = s.split(this.sep).filter(Boolean);
      for (const part of parts) {
        if (part === ".") continue;
        if (part === "..") base.pop();
        else base.push(part);
      }
      return base;
    }

    format(path) {
      if (this.windows) return "C:\\" + path.join("\\");
      return "/" + path.join("/");
    }

    /* The real names (with the right capitals) of a path that exists. */
    canonical(path) {
      const out = [];
      let node = this.root;
      for (const name of path) {
        node = node && node.type === "dir" ? node.children.find((c) => this.same(c.name, name)) : null;
        out.push(node ? node.name : name);
      }
      return out;
    }

    node(path) {
      let node = this.root;
      for (const name of path) {
        if (!node || node.type !== "dir") return null;
        node = node.children.find((c) => this.same(c.name, name));
      }
      return node || null;
    }

    pathOf(node) {
      const out = [];
      for (let n = node; n && n.parent; n = n.parent) out.unshift(n.name);
      return out;
    }

    startsWith(path, prefixText) {
      const prefix = this.parse(prefixText, []);
      return prefix.length <= path.length && prefix.every((name, i) => this.same(name, path[i]));
    }

    canWrite(path, admin) {
      if (admin) return true;
      return !(this.p.readOnly || []).some((ro) => this.startsWith(path, ro));
    }

    canRead(path, admin) {
      if (admin) return true;
      return !(this.p.noRead || []).some((ro) => this.startsWith(path, ro));
    }

    isHidden(entry, forFileManager) {
      if (this.windows) return (this.p.hidden || []).includes(entry.name);
      if (entry.name.startsWith(".")) return true;
      // Finder also hides the system folders at the top of the disk.
      return Boolean(forFileManager && entry.parent === this.root && (this.p.finderHidden || []).includes(entry.name));
    }

    dir(path, admin) {
      const node = this.node(path);
      if (!node) throw new FsError("ENOENT", path);
      if (node.type !== "dir") throw new FsError("ENOTDIR", path);
      if (!this.canRead(path, admin)) throw new FsError("EACCES", path);
      return node;
    }

    list(path, admin) {
      return this.dir(path, admin).children.slice().sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, "en", { sensitivity: "base" }) : a.type === "dir" ? -1 : 1));
    }

    checkName(name) {
      if (!name || name === "." || name === "..") throw new FsError("EINVAL", name);
      // Windows forbids these characters in names; Linux and macOS only forbid "/".
      if (this.windows ? /[<>:"/\\|?*]/.test(name) : name.includes("/")) throw new FsError("EINVAL", name);
    }

    mkdir(path, { parents, admin } = {}) {
      let node = this.root;
      path.forEach((name, i) => {
        let next = node.children.find((c) => this.same(c.name, name));
        const last = i === path.length - 1;
        if (next && next.type !== "dir") throw new FsError("ENOTDIR", path.slice(0, i + 1));
        if (next && last && !parents) throw new FsError("EEXIST", path);
        if (!next) {
          if (!last && !parents) throw new FsError("ENOENT", path.slice(0, i + 1));
          if (!this.canWrite(path.slice(0, i + 1), admin)) throw new FsError("EACCES", path);
          this.checkName(name);
          next = { type: "dir", name, children: [], parent: node, modified: this.clock++ };
          node.children.push(next);
        }
        node = next;
      });
      return node;
    }

    write(path, content, { append, admin } = {}) {
      const parent = this.dir(path.slice(0, -1), admin);
      const name = path[path.length - 1];
      let file = parent.children.find((c) => this.same(c.name, name));
      if (file && file.type === "dir") throw new FsError("EISDIR", path);
      if (!this.canWrite(path, admin)) throw new FsError("EACCES", path);
      if (!file) {
        this.checkName(name);
        file = { type: "file", name, content: "", parent, modified: 0 };
        parent.children.push(file);
      }
      file.content = append ? file.content + content : content;
      file.modified = this.clock++;
      return file;
    }

    read(path, admin) {
      const node = this.node(path);
      if (!node) throw new FsError("ENOENT", path);
      if (node.type === "dir") throw new FsError("EISDIR", path);
      if (!this.canRead(path, admin)) throw new FsError("EACCES", path);
      return node.content;
    }

    remove(path, { recursive, admin } = {}) {
      const node = this.node(path);
      if (!node || !node.parent) throw new FsError(node ? "EACCES" : "ENOENT", path);
      if (!this.canWrite(path, admin)) throw new FsError("EACCES", path);
      if (node.type === "dir" && node.children.length && !recursive) throw new FsError("ENOTEMPTY", path);
      node.parent.children.splice(node.parent.children.indexOf(node), 1);
      return node;
    }

    /* Put an existing node in a folder, with a free name ("name 2" if it is taken). */
    adopt(node, dirPath, name, admin) {
      const dir = this.dir(dirPath, admin);
      if (!this.canWrite(dirPath.concat(name), admin)) throw new FsError("EACCES", dirPath);
      node.name = this.freeName(dir, name);
      node.parent = dir;
      dir.children.push(node);
      return node;
    }

    freeName(dir, name) {
      if (!dir.children.some((c) => this.same(c.name, name))) return name;
      const dot = name.lastIndexOf(".");
      const [stem, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
      for (let i = 2; ; i++) {
        const next = this.windows ? `${stem} (${i})${ext}` : `${stem} ${i}${ext}`;
        if (!dir.children.some((c) => this.same(c.name, next))) return next;
      }
    }

    clone(node, parent) {
      const copy = { type: node.type, name: node.name, parent, modified: this.clock++ };
      if (node.type === "file") copy.content = node.content;
      else copy.children = node.children.map((c) => this.clone(c, copy));
      return copy;
    }

    /* cp / mv: when the target is a folder, the item goes inside it. */
    target(from, to, admin) {
      const node = this.node(from);
      if (!node) throw new FsError("ENOENT", from);
      if (!this.canRead(from, admin)) throw new FsError("EACCES", from);
      const dest = this.node(to);
      if (dest && dest.type === "dir") return { node, dir: to, name: node.name };
      return { node, dir: to.slice(0, -1), name: to[to.length - 1] };
    }

    copy(from, to, { recursive, admin } = {}) {
      const { node, dir, name } = this.target(from, to, admin);
      if (node.type === "dir" && !recursive) throw new FsError("EISDIR", from);
      const parent = this.dir(dir, admin);
      if (!this.canWrite(dir.concat(name), admin)) throw new FsError("EACCES", dir);
      const existing = parent.children.find((c) => this.same(c.name, name));
      if (existing) {
        if (existing.type === "dir" || node.type === "dir") throw new FsError("EEXIST", dir.concat(name));
        parent.children.splice(parent.children.indexOf(existing), 1);
      }
      const copy = this.clone(node, parent);
      copy.name = name;
      parent.children.push(copy);
      return copy;
    }

    move(from, to, { admin } = {}) {
      const { node, dir, name } = this.target(from, to, admin);
      if (!this.canWrite(from, admin)) throw new FsError("EACCES", from);
      const parent = this.dir(dir, admin);
      if (!this.canWrite(dir.concat(name), admin)) throw new FsError("EACCES", dir);
      for (let n = parent; n; n = n.parent) if (n === node) throw new FsError("EINVAL", to); // not into itself
      const existing = parent.children.find((c) => this.same(c.name, name) && c !== node);
      if (existing) {
        if (existing.type === "dir") throw new FsError("EEXIST", dir.concat(name));
        parent.children.splice(parent.children.indexOf(existing), 1);
      }
      node.parent.children.splice(node.parent.children.indexOf(node), 1);
      node.name = name;
      node.parent = parent;
      parent.children.push(node);
      return node;
    }

    size(node) {
      if (node.type === "file") return node.content.length;
      return node.children.reduce((sum, c) => sum + this.size(c), 0);
    }
  }

  OS.sim.FileSystem = FileSystem;
  OS.sim.FsError = FsError;
})();
