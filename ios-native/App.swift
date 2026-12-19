import SwiftUI
import WebKit
import UIKit
import Vision

@main
struct RiteManagerApp: App {
    var body: some Scene {
        WindowGroup {
            Guide().preferredColorScheme(.light)
        }
    }
}

struct Guide: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GuideController { GuideController() }
    func updateUIViewController(_ controller: GuideController, context: Context) {}
    static func dismantleUIViewController(_ controller: GuideController, coordinator: ()) {
        controller.web.configuration.userContentController.removeAllScriptMessageHandlers()
    }
}

final class GuideController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private var activeScan: (key: String, request: VNRecognizeTextRequest)?
    let web = WKWebView(frame: .zero, configuration: WKWebViewConfiguration())
    private let guide = Bundle.main.url(forResource: "Guide", withExtension: "html")!

    override func loadView() { view = web }

    override func viewDidLoad() {
        super.viewDidLoad()
        web.uiDelegate = self
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        for key in ["sharePlan", "printGuide", "exportQuote", "readQuote"] {
            web.configuration.userContentController.add(self, name: key)
        }
        reloadGuide()
    }

    private func reloadGuide() {
        web.loadFileURL(guide, allowingReadAccessTo: guide)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { reloadGuide() }

    private func unavailable(_ text: String) {
        let alert = UIAlertController(title: "無法開啟", message: text, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "複製", style: .default) { _ in UIPasteboard.general.string = text })
        alert.addAction(UIAlertAction(title: "關閉", style: .cancel))
        present(alert, animated: true)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if url.isFileURL && url.standardizedFileURL.path == guide.standardizedFileURL.path {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        guard action.navigationType == .linkActivated, action.sourceFrame.isMainFrame,
              let scheme = url.scheme?.lowercased(),
              ["https", "http", "tel", "mailto"].contains(scheme) else { return }
        let number = String(url.absoluteString.dropFirst(4))
        if scheme == "tel" && !number.allSatisfy({ "0123456789+-() ".contains($0) }) { return }
        UIApplication.shared.open(url, options: [:]) { [weak self] opened in
            if !opened { self?.unavailable(scheme == "tel" ? number : url.absoluteString) }
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let box = UIAlertController(title: "確認操作", message: message, preferredStyle: .alert)
        box.addAction(UIAlertAction(title: "取消", style: .cancel) { _ in completionHandler(false) })
        box.addAction(UIAlertAction(title: "確定", style: .destructive) { _ in completionHandler(true) })
        present(box, animated: true)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.webView === web,
              web.url?.path == guide.path else { return }
        let rect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        if message.name == "readQuote" {
            guard let payload = message.body as? [String: String] else { return }
            if let cancel = payload["cancel"] {
                if activeScan?.key == cancel {
                    activeScan?.request.cancel()
                    activeScan = nil
                }
                return
            }
            guard let key = payload["key"], let raw = payload["image"] else { return }
            activeScan?.request.cancel()
            let request = VNRecognizeTextRequest()
            activeScan = (key, request)
            let detailed = payload["mode"] == "detail"
            DispatchQueue.global(qos: .userInitiated).async { [weak self] in
                // Keep Traditional Chinese available even on devices with Latin-only fast recognition.
                request.recognitionLevel = .accurate
                request.recognitionLanguages = ["zh-Hant", "en-US"]
                request.usesLanguageCorrection = detailed
                request.minimumTextHeight = detailed ? 0.003 : 0.007
                var lines: [String] = []
                do {
                    guard raw.utf8.count < 16000000, let data = Data(base64Encoded: raw) else { throw URLError(.cannotDecodeRawData) }
                    try VNImageRequestHandler(data: data, options: [:]).perform([request])
                    let items = (request.results ?? []).sorted { $0.boundingBox.midY > $1.boundingBox.midY }
                    var groups: [[VNRecognizedTextObservation]] = []
                    for item in items {
                        if let anchor = groups.last?.first,
                           abs(anchor.boundingBox.midY - item.boundingBox.midY) < 0.55 * max(anchor.boundingBox.height, item.boundingBox.height) {
                            let index = groups.count - 1
                            groups[index].append(item)
                        } else {
                            groups.append([item])
                        }
                    }
                    lines = groups.map { group in
                        group.sorted { $0.boundingBox.minX < $1.boundingBox.minX }
                            .compactMap { $0.topCandidates(1).first?.string }.joined(separator: " ")
                    }
                } catch { lines = [] }
                let result = lines
                DispatchQueue.main.async { [weak self] in
                    guard let self = self, self.activeScan?.key == key, self.web.url?.path == self.guide.path else { return }
                    self.activeScan = nil
                    self.web.callAsyncJavaScript("window.quoteScan?.(key, lines)", arguments: ["key":key, "lines":result], in: nil, in: .page, completionHandler: nil)
                }
            }
            return
        }
        guard presentedViewController == nil else { return }
        if message.name == "exportQuote" {
            guard let payload = message.body as? [String: Any],
                  let format = payload["format"] as? String, ["jpg", "pdf"].contains(format),
                  let pages = payload["pages"] as? [String], !pages.isEmpty, pages.count <= 60 else {
                unavailable("報價頁數過多或格式有誤，請分單輸出。")
                return
            }
            let fm = FileManager.default
            let folder = fm.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
            do {
                try fm.createDirectory(at: folder, withIntermediateDirectories: true)
                var files = [URL]()
                if format == "pdf" {
                    let url = folder.appendingPathComponent("服務報價單.pdf")
                    let bounds = CGRect(x: 0, y: 0, width: 595, height: 842)
                    var invalid = false
                    try UIGraphicsPDFRenderer(bounds: bounds).writePDF(to: url) { context in
                        for page in pages {
                            autoreleasepool {
                                guard let data = Data(base64Encoded: page), let image = UIImage(data: data)
                                else { invalid = true; return }
                                context.beginPage()
                                image.draw(in: bounds)
                            }
                        }
                    }
                    if invalid { throw CocoaError(.fileReadCorruptFile) }
                    files.append(url)
                } else {
                    for (i,page) in pages.enumerated() {
                        guard let data = Data(base64Encoded: page), UIImage(data: data) != nil
                        else { throw CocoaError(.fileReadCorruptFile) }
                        let url = folder.appendingPathComponent(String(format: "服務報價單-%02d.jpg", i+1))
                        try data.write(to: url, options: .atomic)
                        files.append(url)
                    }
                }
                let sheet = UIActivityViewController(activityItems: files, applicationActivities: nil)
                sheet.popoverPresentationController?.sourceView = view
                sheet.popoverPresentationController?.sourceRect = rect
                sheet.completionWithItemsHandler = { _, _, _, _ in try? FileManager.default.removeItem(at: folder) }
                present(sheet, animated: true)
            } catch {
                try? fm.removeItem(at: folder)
                unavailable("輸出失敗，請確認裝置儲存空間。")
            }
        } else if message.name == "printGuide" {
            let printer = UIPrintInteractionController.shared
            printer.printFormatter = web.viewPrintFormatter()
            printer.present(from: rect, in: view, animated: true, completionHandler: nil)
        } else if message.name == "sharePlan", let content = message.body as? String {
            let sheet = UIActivityViewController(activityItems: [content], applicationActivities: nil)
            sheet.popoverPresentationController?.sourceView = view
            sheet.popoverPresentationController?.sourceRect = rect
            present(sheet, animated: true)
        }
    }
}
