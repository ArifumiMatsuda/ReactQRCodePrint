import { useEffect, useRef, useState } from 'react'
import QRCodeStyling from 'qr-code-styling'
import './App.css'

const qrSize = 100
const qrPadding = 10

const qrCode = new QRCodeStyling({
  width: qrSize,
  height: qrSize,
  type: 'canvas', // use canvas to get image directly
  data: 'https://kdl.co.jp',
  dotsOptions: {
    color: '#4267b2',
    type: 'rounded',
  },
  backgroundOptions: {
    color: '#ffffff',
  },
  imageOptions: {
    crossOrigin: 'anonymous',
    margin: 5,
  },
})

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [count, setCount] = useState(0)

  // Draw QR Code onto main canvas
  useEffect(() => {
    const drawQRToCanvas = async () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      // 白背景
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // QRコードを画像に変換（Blob → Image）
      const blob = await qrCode.getRawData('png')
      const img = new Image()
      img.src = URL.createObjectURL(blob)
      img.onload = () => {
        const x = canvas.width - qrSize - qrPadding
        const y = canvas.height - qrSize - qrPadding
        ctx.drawImage(img, x, y, qrSize, qrSize)
      }
    }

    drawQRToCanvas()
  }, [])

  // QR領域だけを切り出して印刷
  const handlePrintQRRegion = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const x = canvas.width - qrSize - qrPadding
    const y = canvas.height - qrSize - qrPadding

    const qrImageData = ctx.getImageData(x, y, qrSize, qrSize)

    // 新しいCanvasに貼り付け
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = qrSize
    tempCanvas.height = qrSize
    const tempCtx = tempCanvas.getContext('2d')
    if (!tempCtx) return

    tempCtx.putImageData(qrImageData, 0, 0)

    const printWindow = window.open('', '', 'width=300,height=300')
    if (!printWindow) return

    printWindow.document.write(`
      <html>
        <head><title>Print QR</title></head>
        <body style="margin:0;display:flex;justify-content:center;align-items:center;height:100vh">
          <img src="${tempCanvas.toDataURL('image/png')}" width="${qrSize}" height="${qrSize}" />
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
    printWindow.close()
  }

  return (
    <>
      <h1>QRコード付きキャンバス</h1>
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