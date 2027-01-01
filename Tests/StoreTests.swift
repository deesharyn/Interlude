import Foundation

@main struct Tests {
  static func main() throws {
    let dir = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
    defer { try? FileManager.default.removeItem(at: dir) }
    let store = try Store(dir)
    let empty = try store.read()
    let input = Data(#"{"type":"动作","raw":"他把伞推了过去。","tags":["雨天"],"request":"1"}"#.utf8)
    let first = try store.add(input)
    let second = try store.add(input)
    precondition(first == second)
    do {
      try store.save(empty)
      fatalError("stale write accepted")
    } catch {}
    let previous = try store.read()
    var next = previous
    next.projects = ["短片"]
    next.data[0].projects = [0]
    try store.save(next)
    let files = try FileManager.default.contentsOfDirectory(
      at: dir.appendingPathComponent("Backups"), includingPropertiesForKeys: nil)
    let snapshot = try Library.parse(String(contentsOf: files[0], encoding: .utf8))
    precondition(snapshot.data[0].raw == previous.data[0].raw)
    try store.save(snapshot, restoring: true)
    let restored = try Store(dir).read()
    precondition(restored.projects.isEmpty && restored.data.count == 1 && restored.revision == 3)
    do {
      _ = try store.add(Data(#"{"raw":"    "}"#.utf8))
      fatalError("empty record accepted")
    } catch {}
    let current = try store.read()
    precondition(current.revision == 3)
    var updated = restored
    updated.categories = ["道具"]
    let sample = "data:image/jpeg;base64,/9j/2Q=="
    updated.album = (0..<6).map { WallPhoto(n: $0, title: "照片", src: sample) }
    updated.data[0].type = "场景"
    updated.data[0].art = sample
    try store.save(updated)
    let backup = try Library.parse(store.read().encoded())
    try store.save(restored, restoring: true)
    try store.save(backup, restoring: true)
    _ = try store.add(Data(#"{"type":"道具","raw":"钥匙"}"#.utf8))
    let checked = try store.read()
    precondition(checked.data[0].type == "道具" && checked.data[1].art == sample)
    precondition(checked.album?.last?.src == sample)
    var invalid = checked
    invalid.data[0].art = sample
    do {
      try store.save(invalid)
      fatalError("non-scene photo accepted")
    } catch {}
    let unchanged = try store.read()
    precondition(unchanged.revision == checked.revision)
    print("PASS: photos, categories, scene restrictions, conflict protection, duplicate requests, backup, restore, rollback")
  }
}
