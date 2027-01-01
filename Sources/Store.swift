import Foundation
import SQLite3

struct Problem: LocalizedError {
  let errorDescription: String?
  init(_ text: String) { errorDescription = text }
}

struct Entry: Codable {
  var id: Int
  var type, title, raw, place, beat, scene, date: String
  var tags: [String]
  var projects: [Int]
  var star: Int
  var art: String?
  var deleted: Bool?
  var request: String?
  var created: Date?
}

private func validPhoto(_ src: String) -> Bool {
  let header = "data:image/jpeg;base64,"
  guard src.hasPrefix(header), src.utf8.count <= 8_000_000,
        let bytes = Data(base64Encoded: String(src.dropFirst(header.count))) else { return false }
  return bytes.starts(with: [0xff, 0xd8, 0xff])
}

struct WallPhoto: Codable {
  var n: Int?
  var title: String
  var src: String?
  var valid: Bool {
    if let src { return validPhoto(src) }
    return (0..<6).contains(n ?? -1)
  }
}

struct Library: Codable {
  var categories: [String]?
  var album: [WallPhoto]?
  var data: [Entry] = []
  var projects: [String] = []
  var limit = 3
  var list = false
  var revision = 0
  var version = 1
  func encoded() throws -> String {
    String(decoding: try JSONEncoder().encode(self), as: UTF8.self)
  }
  static func parse(_ text: String) throws -> Library {
    let s = try JSONDecoder().decode(Library.self, from: Data(text.utf8))
    let defaults = ["对白", "人物", "动作", "场景", "事件", "念头"]
    let names = defaults + (s.categories ?? [])
    let allowed = Set(names)
    guard allowed.count == names.count,
      names.allSatisfy({ !$0.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty &&
          !$0.hasPrefix("@") && !["首页","全部素材","我的收藏","待整理"].contains($0) }),
      s.album.map({ $0.count == 6 && $0.allSatisfy { $0.valid } }) ?? true,
      s.version == 1, [1, 3, 5].contains(s.limit),
      Set(s.data.map(\.id)).count == s.data.count,
      s.data.allSatisfy({ e in
        e.id > 0 && e.id < 9_007_199_254_740_991
          && allowed.contains(e.type)
          && (["", "sea", "shop", "lift"].contains(e.art ?? "") ||
            (e.type == "场景" && validPhoto(e.art ?? "")))
          && !e.raw.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
          && e.projects.allSatisfy(s.projects.indices.contains)
      })
    else { throw Problem("素材数据格式不正确，未覆盖原库。") }
    return s
  }
}

final class Store {
  let folder: URL
  private var db: OpaquePointer?
  private let fm = FileManager.default
  init(_ folder: URL) throws {
    self.folder = folder
    try fm.createDirectory(
      at: folder, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
    guard sqlite3_open(folder.appendingPathComponent("Shixi.sqlite").path, &db) == SQLITE_OK else {
      throw Problem("无法打开本地数据库")
    }
    sqlite3_busy_timeout(db, 4000)
    try run(
      "CREATE TABLE IF NOT EXISTS library (id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL)")
    try run("INSERT OR IGNORE INTO library VALUES(1,?)", try Library().encoded())
  }
  deinit { sqlite3_close(db) }
  private var error: Problem { Problem(String(cString: sqlite3_errmsg(db))) }
  @discardableResult private func run(_ sql: String, _ text: String? = nil) throws -> String {
    var stmt: OpaquePointer?
    guard sqlite3_prepare_v2(db, sql, -1, &stmt, nil) == SQLITE_OK else { throw error }
    defer { sqlite3_finalize(stmt) }
    if let text = text {
      guard
        sqlite3_bind_text(stmt, 1, text, -1, unsafeBitCast(-1, to: sqlite3_destructor_type.self))
          == SQLITE_OK
      else { throw error }
    }
    switch sqlite3_step(stmt) {
    case SQLITE_ROW: return String(cString: sqlite3_column_text(stmt, 0))
    case SQLITE_DONE: return ""
    default: throw error
    }
  }
  func revision() throws -> String {
    try run("SELECT json_extract(body, '$.revision') FROM library WHERE id=1")
  }
  func read() throws -> Library { try Library.parse(run("SELECT body FROM library WHERE id=1")) }
  private func backup(_ old: Library, forced: Bool) throws {
    guard old.revision > 0 else { return }
    let dir = folder.appendingPathComponent("Backups")
    try fm.createDirectory(at: dir, withIntermediateDirectories: true)
    let date = DateFormatter()
    date.dateFormat = "yyyy-MM-dd"
    let name = forced ? "before-restore-\(UUID().uuidString)" : "daily-" + date.string(from: Date())
    let url = dir.appendingPathComponent(name + ".json")
    guard !fm.fileExists(atPath: url.path) else { return }
    try Data(old.encoded().utf8).write(to: url, options: .atomic)
    let daily = try fm.contentsOfDirectory(atPath: dir.path).filter {
      $0.hasPrefix("daily-") && $0.hasSuffix(".json")
    }.sorted()
    for file in daily.dropLast(30) { try fm.removeItem(at: dir.appendingPathComponent(file)) }
  }
  @discardableResult func save(_ input: Library, restoring: Bool = false) throws -> Int {
    try run("BEGIN IMMEDIATE")
    do {
      let old = try read()
      guard restoring || old.revision == input.revision else { throw Problem("素材库已更新，请重新加载后再试。") }
      try backup(old, forced: restoring)
      var next = input
      next.revision = old.revision + 1
      let text = try next.encoded()
      _ = try Library.parse(text)
      try run("UPDATE library SET body=? WHERE id=1", text)
      try run("COMMIT")
      return next.revision
    } catch {
      _ = try? run("ROLLBACK")
      throw error
    }
  }
  func add(_ json: Data) throws -> Int {
    struct Capture: Decodable {
      let raw: String
      let title, type, place, beat, scene, request: String?
      let tags: [String]?
    }
    let c = try JSONDecoder().decode(Capture.self, from: json)
    var s = try read()
    if let key = c.request, !key.isEmpty, let e = s.data.first(where: { $0.request == key }) {
      guard e.raw == c.raw else { throw Problem("请求编号已用于其他原文。") }
      return e.id
    }
    let id = (s.data.map(\.id).max() ?? 0) + 1
    let f = DateFormatter()
    f.dateFormat = "yyyy.MM.dd"
    let entry = Entry(
      id: id, type: c.type ?? "对白", title: c.title ?? String(c.raw.prefix(20)), raw: c.raw,
      place: c.place ?? "", beat: c.beat ?? "", scene: c.scene ?? "", date: f.string(from: Date()),
      tags: c.tags ?? [], projects: [], star: 0, request: c.request, created: Date())
    s.data.insert(entry, at: 0)
    try save(s)
    return id
  }
}
