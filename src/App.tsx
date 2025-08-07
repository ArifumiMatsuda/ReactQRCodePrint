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
    const drawImageAndQR = async () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // 猫の画像を読み込む
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.src =
        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/Domestic_cat_2011_G02.jpg/1280px-Domestic_cat_2011_G02.jpg'

      image.onload = async () => {
        // 背景画像を描画
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height)

        // QRコードを生成しImageに変換
        const blob = await qrCode.getRawData('svg')
        const qrImg = new Image()
        qrImg.src = URL.createObjectURL(blob)

        qrImg.onload = () => {
          const x = canvas.width - qrSize - qrPadding
          const y = canvas.height - qrSize - qrPadding
          ctx.drawImage(qrImg, x, y, qrSize, qrSize)
        }
      }
    }

    drawImageAndQR()
  }, [])

  const handlePrintQRRegion = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const x = canvas.width - qrSize - qrPadding
    const y = canvas.height - qrSize - qrPadding
    const qrImageData = ctx.getImageData(x, y, qrSize, qrSize)

    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = qrSize
    tempCanvas.height = qrSize
    const tempCtx = tempCanvas.getContext('2d')
    if (!tempCtx) return

    tempCtx.putImageData(qrImageData, 0, 0)

    const printWindow = window.open('', '', 'width=300,height=300')
    if (!printWindow) return

    const imageDataUrl = tempCanvas.toDataURL('image/png')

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
    printWindow.document.close()
  }

  return (
    <>
      <h1>猫の画像＋QRコード</h1>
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