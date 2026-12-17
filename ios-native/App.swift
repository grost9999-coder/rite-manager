import SwiftUI
import WebKit
import UIKit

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
    let web = WKWebView(frame: .zero, configuration: WKWebViewConfiguration())
    private let guide = Bundle.main.url(forResource: "Guide", withExtension: "html")!

    override func loadView() { view = web }

    override func viewDidLoad() {
        super.viewDidLoad()
        web.uiDelegate = self
        web.navigationDelegate = self
        web.scrollView.contentInsetAdjustmentBehavior = .never
        for key in ["sharePlan", "printGuide"] {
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
              web.url?.path == guide.path, presentedViewController == nil else { return }
        let rect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        if message.name == "printGuide" {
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
