import { useEffect, useRef, useState } from 'react'
import QRCodeStyling from 'qr-code-styling'
import './App.css'

const qrSize = 100
const qrPadding = 10

const qrCode = new QRCodeStyling({
  width: qrSize,
  height: qrSize,
  type: 'canvas',
  data: 'https://example.co.jp',
  dotsOptions: {
    color: '#4267b2',
    type: 'rounded',
  },
  backgroundOptions: {
    color: 'transparent',
  },
  imageOptions: {
    crossOrigin: 'anonymous',
    margin: 5,
  },
})

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const drawWhiteBackgroundAndQR = async () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // 白背景を描画
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // QRコードを生成してImageに変換
      const blob = await qrCode.getRawData('svg')
      const qrImg = new Image()
      qrImg.src = URL.createObjectURL(blob)

      // QRコードの描画位置を計算
      qrImg.onload = () => {
        const x = canvas.width - qrSize - qrPadding
        const y = canvas.height - qrSize - qrPadding
        ctx.drawImage(qrImg, x, y, qrSize, qrSize)
      }
    }

    drawWhiteBackgroundAndQR()
  }, [])

  const handlePrintQRRegion = () => {
    // canvas の参照を取得
    const canvas = canvasRef.current
    if (!canvas) return

    // 2D コンテキストを取得
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // QRコードの描画位置（右下）を計算し、該当領域の画像データを取得
    const x = canvas.width - qrSize - qrPadding
    const y = canvas.height - qrSize - qrPadding
    const qrImageData = ctx.getImageData(x, y, qrSize, qrSize)

    // 一時的な canvas を作成して QRコード部分だけを描画
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = qrSize
    tempCanvas.height = qrSize
    const tempCtx = tempCanvas.getContext('2d')
    if (!tempCtx) return

    // QRコード画像データを一時キャンバスに転送
    tempCtx.putImageData(qrImageData, 0, 0)

    // 新しいウィンドウを開いて印刷用ページを準備
    const printWindow = window.open('', '', 'width=300,height=300')
    if (!printWindow) return

    // 一時キャンバスを PNG 形式のデータURLとして取得
    const imageDataUrl = tempCanvas.toDataURL('image/png')

    // 印刷用のHTMLを新しいウィンドウに書き込む
    printWindow.document.write(`
    <html>
      <head>
        <title>QR Print</title>
        <style>
          body {
            margin: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
          }
        </style>
      </head>
      <!-- body の onload で「画像読み込み＋DOM読み込み完了後」に print を実行 -->
      <body onload="window.focus(); window.print(); window.close();">
        <img
          src="${imageDataUrl}"
          width="${qrSize}"
          height="${qrSize}"
          alt="QRコード"
        />
      </body>
    </html>
  `)

    // 書き込み完了を通知
    printWindow.document.close()
  }

  return (
    <>
      <h1>QRコード</h1>
      <div className="canvas-container">
        <canvas id="myCanvas" ref={canvasRef} width={640} height={360} />
      </div>
      <div className="card">
        <button onClick={() => setCount(count + 1)}>count is {count}</button>
        <button onClick={handlePrintQRRegion}>QRコード領域を印刷</button>
      </div>
    </>
  )
}

export default App