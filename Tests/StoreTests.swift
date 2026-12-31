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
    print("PASS: conflict protection, duplicate requests, backup, restore, rollback")
  }
}
