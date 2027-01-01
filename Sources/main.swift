import AppKit
import UniformTypeIdentifiers
import WebKit

let args = CommandLine.arguments
let testing = args.contains("--self-test")
let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
let folder =
  testing
  ? FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
  : base.appendingPathComponent("Shixi")
let store: Store
func fail(_ error: Error) -> Never {
  fputs(error.localizedDescription + "\n", stderr)
  if args.count == 1 {
    _ = NSApplication.shared
    NSAlert(error: error).runModal()
  }
  exit(1)
}
do {
  store = try Store(folder)
  if args.contains("--add") {
    let id = try store.add(FileHandle.standardInput.readDataToEndOfFile())
    print("幕间 Interlude #\(id)")
    exit(0)
  }
} catch { fail(error) }

final class Desktop: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate {
  var window: NSWindow!
  var web: WKWebView!
  var loaded = false
  var testVisual = "{}"
  var didLeave = false
  var testStep = 0
  func applicationDidFinishLaunching(_ notification: Notification) {
    let main = NSMenu()
    let appMenu = NSMenu()
    let edit = NSMenu(title: "编辑")
    let file = NSMenu(title: "素材库")
    for menu in [appMenu, file, edit] {
      let item = NSMenuItem()
      main.addItem(item)
      item.submenu = menu
    }
    appMenu.addItem(
      withTitle: "关于幕间 Interlude", action: #selector(NSApplication.orderFrontStandardAboutPanel(_:)),
      keyEquivalent: "")
    appMenu.addItem(
      withTitle: "隐藏幕间 Interlude", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    appMenu.addItem(
      withTitle: "退出幕间 Interlude", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    for (title, key, action) in [
      ("新建素材", "n", "new"), ("搜索素材", "f", "find"), ("首页", "1", "home"), ("全部素材", "2", "library"),
      ("偏好设置", ",", "prefs"),
    ] {
      let m = file.addItem(withTitle: title, action: #selector(command(_:)), keyEquivalent: key)
      m.target = self
      m.representedObject = action
    }
    for (title, key, action) in [
      ("撤销", "z", "undo:"), ("剪切", "x", "cut:"), ("拷贝", "c", "copy:"), ("粘贴", "v", "paste:"),
      ("全选", "a", "selectAll:"),
    ] {
      edit.addItem(withTitle: title, action: Selector(action), keyEquivalent: key)
    }
    NSApp.mainMenu = main
    let config = WKWebViewConfiguration()
    config.websiteDataStore = .nonPersistent()
    web = WKWebView(frame: .zero, configuration: config)
    web.uiDelegate = self
    web.navigationDelegate = self
    window = NSWindow(
      contentRect: NSRect(x: 0, y: 0, width: 1120, height: 760),
      styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false
    )
    window.title = "幕间 Interlude"
    window.minSize = NSSize(width: 850, height: 600)
    window.contentView = web
    window.center()
    if !testing {
      window.setFrameAutosaveName("ShixiMain")
      window.makeKeyAndOrderFront(nil)
      NSApp.activate(ignoringOtherApps: true)
    }
    guard let url = Bundle.main.url(forResource: "index", withExtension: "html") else {
      fail(Problem("缺少界面资源"))
    }
    web.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
    if testing {
      DispatchQueue.main.asyncAfter(deadline: .now() + 20) { fail(Problem("自检超时")) }
    }
  }
  @objc func command(_ sender: NSMenuItem) {
    if let action = sender.representedObject as? String {
      web.evaluateJavaScript("window.command('\(action)')")
    }
  }
  func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
  func applicationDidResignActive(_ notification: Notification) {
    didLeave = loaded
  }
  func applicationDidBecomeActive(_ notification: Notification) {
    if loaded {
      web.evaluateJavaScript(didLeave ? "window.refreshLibrary();window.enterInterlude()" : "window.refreshLibrary()")
    }
    didLeave = false
  }
  func webView(
    _ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
    decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
  ) {
    decisionHandler(
      action.request.url == Bundle.main.url(forResource: "index", withExtension: "html")
        ? .allow : .cancel)
  }
  func webView(
    _ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
    initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void
  ) {
    guard frame.isMainFrame, frame.request.url?.isFileURL == true else {
      completionHandler(nil)
      return
    }
    let panel = NSOpenPanel()
    panel.allowedContentTypes = [.jpeg, .png, .webP, UTType(filenameExtension: "avif") ?? .jpeg]
    panel.canChooseDirectories = false
    panel.beginSheetModal(for: window) { result in
      completionHandler(result == .OK ? panel.urls : nil)
    }
  }
  func webView(
    _ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String,
    defaultText: String?, initiatedByFrame frame: WKFrameInfo,
    completionHandler: @escaping (String?) -> Void
  ) {
    guard frame.isMainFrame, frame.request.url?.isFileURL == true else {
      completionHandler(nil)
      return
    }
    do {
      switch prompt {
      case "visualLoad":
        completionHandler(testing ? testVisual : UserDefaults.standard.string(forKey:"homeAppearance") ?? "{}")
      case "visualSave":
        if let value = defaultText, value.utf8.count < 4096 {
          if testing { testVisual = value }
          else { UserDefaults.standard.set(value, forKey:"homeAppearance") }
        }
        completionHandler("ok")
      case "load":
        if let expected = defaultText, !expected.isEmpty, try store.revision() == expected {
          completionHandler("unchanged")
        } else {
          completionHandler(try store.read().encoded())
        }
      case "save":
        let library = try Library.parse(defaultText ?? "")
        completionHandler(String(try store.save(library)))
      case "folder":
        NSWorkspace.shared.open(folder)
        completionHandler("ok")
      case "export":
        let panel = NSSavePanel()
        panel.allowedContentTypes = [.json]
        panel.nameFieldStringValue = "幕间 Interlude素材库.json"
        guard panel.runModal() == .OK, let url = panel.url else {
          completionHandler(nil)
          return
        }
        try Data(store.read().encoded().utf8).write(to: url, options: .atomic)
        completionHandler("ok")
      case "restore":
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.json]
        guard panel.runModal() == .OK, let url = panel.url else {
          completionHandler(nil)
          return
        }
        let snapshot = try Library.parse(String(contentsOf: url, encoding: .utf8))
        let confirm = NSAlert()
        confirm.messageText = "恢复所选备份？"
        confirm.informativeText = "备份内共 \(snapshot.data.count) 条记录（含回收站）。当前库将自动备份，再由所选内容替换。"
        confirm.addButton(withTitle: "取消")
        confirm.addButton(withTitle: "备份并恢复")
        guard confirm.runModal() == .alertSecondButtonReturn else {
          completionHandler(nil)
          return
        }
        try store.save(snapshot, restoring: true)
        completionHandler("ok")
      default: completionHandler(nil)
      }
    } catch {
      if testing { fail(error) }
      NSAlert(error: error).runModal()
      completionHandler(nil)
    }
  }
  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    loaded = true
    guard testing else { return }
    if testStep == 2 {
      web.evaluateJavaScript("""
        (()=>{const q=s=>document.querySelector(s);
          q('.print').click();
          const wall=q('.largePrint .photo').style.backgroundImage.includes('data:image/jpeg');
          q('.backDesk').click();q('[data-id="场景"]').click();
          return wall && !!q('.results img.art') && !!q('[data-id="声音"]')})()
        """) { value, error in
        if let error { fail(error) }
        guard value as? Bool == true else { fail(Problem("配图或分类重载失败")) }
        print("PASS: WKWebView capture, titles, translations, appearance, favorites, CLI, trash, projects, categories, scene and wall photo round-trip")
        try? FileManager.default.removeItem(at: folder)
        exit(0)
      }
      return
    }
    let script =
      testStep == 0
      ? """
      (()=>{const q=s=>document.querySelector(s);const line=()=>q('.filmline').textContent;
      const seen=new Set(), languages=new Set();
      for(let i=0;i<18;i++){const lang=q('.filmline').lang;
      if(!line()||!/^《[一-龥。]+》 · [0-9]{4}$/.test(q('.credit').textContent))return false;
      if(['en','fr'].includes(lang)?/[一-龥]/.test(line()):lang==='ja'?!/[ぁ-ん]/.test(line()):!/[一-龥]/.test(line()))return false;
      if((lang==='zh-Hans')!==(!q('.translation').textContent))return false;
      languages.add(lang);seen.add(line());q('.changeLine').click()}
      if(seen.size!==18||languages.size!==4)return false;
      const prev=line();window.enterInterlude();if(line()===prev)return false;
      q('.openStyle').click();q('[value="night"]').click();q('.styleApply').click();
      q('.print').click();q('.manage').click();q('.legend').value='自检照片';
      q('.legend').dispatchEvent(new Event('input'));q('.modal .primary').click();q('.backDesk').click();
      const current=line();q('.compose textarea').value='车站测试';q('[data-a=capture]').click();
      if(line()!==current)return false;q('[data-a=read]').click();q('.detail [data-a=star]').click();return q('.detail').innerText.includes('车站测试')})()
      """
      : """
      (()=>{const q=s=>document.querySelector(s);if(q('#shixidesk').dataset.palette!=='night')return false;
      q('.print').click();if(q('.caption').textContent!=='自检照片')return false;q('.backDesk').click();
      const first=q('.filmline').textContent;q('[data-a=library]').click();
      q('[data-a=home]').click();if(q('.filmline').textContent===first)return false;q('[data-a=library]').click();
      if(document.querySelectorAll('.tile').length!==2 || !q('.marked'))return false;
      q('.tile').click();q('[data-a=remove]').click();q('.modal .primary').click();
      if(document.querySelectorAll('.tile').length!==1)return false;
      q('[data-a=bin]').click();q('[data-a=recover]').click();
      q('[data-a=project]').click();q('.modal input').value='毕业短片';q('.modal .primary').click();
      q('[data-a=new]').click();q('.modal textarea').value='特别对白';q('.modal .primary').click();
      if(!q('.detail').innerText.includes('毕业短片') || document.querySelectorAll('.tile').length!==1)return false;
      q('[data-a=category]').click();q('.modal input').value='声音';q('.modal .primary').click();
      q('[data-a=new]').click();if(q('.modal select').value!=='声音'||!q('.modal .sceneCover').hidden)return false;
      q('.modal textarea').value='风铃';q('.modal .primary').click();
      q('[data-id="场景"]').click();q('[data-a=new]').click();
      if(q('.modal .sceneCover').hidden)return false;
      q('.modal textarea').value='雨夜';q('.modal .primary').click();
      return !!q('.editCover') && document.querySelectorAll('.tile').length===1})()
      """
    web.evaluateJavaScript(script) { result, error in
      if let error = error { fail(error) }
      guard result as? Bool == true else { fail(Problem("界面自检失败")) }
      do {
        if self.testStep == 0 {
          let state = try store.read()
          guard state.data.first?.star == 1 else { throw Problem("收藏未保存") }
          let sample = Data(#"{"raw":"离别","request":"abc","tags":["测试"]}"#.utf8)
          _ = try store.add(sample)
          _ = try store.add(sample)
          self.testStep = 1
          webView.reload()
        } else {
          let imageTest = """
          const q=s=>document.querySelector(s);
          const canvas=document.createElement('canvas');
          canvas.width=240;canvas.height=120;
          canvas.getContext('2d').fillRect(0,0,240,120);
          const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));
          async function upload(selector){
          const dt=new DataTransfer();
          dt.items.add(new File([blob],'test.png',{type:'image/png'}));
            const input=q(selector);
            input.files=dt.files;input.dispatchEvent(new Event('change'));
            for(let i=0;i<100 && q('.modal .primary').disabled;i++)
              await new Promise(done=>setTimeout(done,20));
            const tip=q('.modal .coverTip,.modal .photoTip').textContent;
            q('.modal .primary').click();
            return tip;
          }
          q('.detail [data-a=edit]').click();const detail=await upload('.modal .coverFile');
          if(!q('.detail img.art'))return 'scene: '+detail;
          q('[data-a=home]').click();q('.print').click();q('.manage').click();
          const tip=await upload('.localPic');
          return q('.largePrint .photo').style.backgroundImage.includes('data:image/jpeg')?'ok':'wall: '+tip;
          """
          webView.callAsyncJavaScript(imageTest, arguments: [:], in: nil, in: .page) { result in
            do {
              let status = try result.get() as? String ?? "?"
              guard status == "ok" else { throw Problem("导入图片失败 " + status) }
              let state = try store.read()
              guard state.album?.first?.src != nil, state.data.first?.art?.hasPrefix("data:") == true,
                state.categories == ["声音"] else { throw Problem("图片或分类未保存") }
              self.testStep = 2
              webView.reload()
            } catch { fail(error) }
          }
        }
      } catch { fail(error) }
    }
  }
}
let app = NSApplication.shared
let delegate = Desktop()
app.delegate = delegate
app.setActivationPolicy(testing ? .accessory : .regular)
app.run()
