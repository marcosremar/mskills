import AppKit
import Vision

for path in CommandLine.arguments.dropFirst() {
    guard let image = NSImage(contentsOfFile: path),
          let cg = image.cgImage(forProposedRect: nil, context: nil, hints: nil) else { continue }
    let w = CGFloat(cg.width), h = CGFloat(cg.height)
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    try? VNImageRequestHandler(cgImage: cg).perform([request])
    let name = (path as NSString).lastPathComponent
    for observation in request.results ?? [] {
        guard let candidate = observation.topCandidates(1).first, candidate.confidence >= 0.5 else { continue }
        let text = candidate.string
        text.enumerateSubstrings(in: text.startIndex..<text.endIndex, options: .byWords) { word, range, _, _ in
            guard let word = word, word.count >= 2, let box = try? candidate.boundingBox(for: range)?.boundingBox else { return }
            let x = box.minX * w, y = (1 - box.maxY) * h
            print("\(name)\t\(Int(x))\t\(Int(y))\t\(Int(box.width * w))\t\(Int(box.height * h))\t\(word)")
        }
    }
}
