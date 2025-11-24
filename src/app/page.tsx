'use client';

import Image from 'next/image';
import { useState, useRef } from 'react';

// SVGを追加
type ImageFormat = 'png' | 'jpeg' | 'webp' | 'svg';

export default function Home() {
  const [format, setFormat] = useState<ImageFormat>('png');
  const [isConverting, setIsConverting] = useState(false);
  // 変換用に非表示のCanvasを用意するためのref
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleDownload = async () => {
    // 元画像がSVGの場合は、変換せずにそのままダウンロードさせる等の分岐も考えられるけど、
    // 今回は「PNG画像をSVGに変換する」という難易度の高い処理になるため、
    // 単純なCanvas変換ではラスター画像（ドット絵）としてのSVG埋め込みになるんだ。
    // ベクターデータへの変換（トレース）はブラウザだけだとすごく難しいの。

    // なので、SVGを選んだ場合は、
    // 「Canvasに描画された画像を、SVGの<image>タグでラップしてダウンロードさせる」
    // というアプローチで実装してみるね！

    setIsConverting(true);

    try {
      // 1. 画像読み込み
      const img = new window.Image();
      img.src = '/image/oni01.png';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      let downloadUrl = '';

      if (format === 'svg') {
        // === SVGへの変換処理 ===
        // PNG画像をSVGの中に埋め込む形にするよ（ベクター化ではない点に注意！）
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context error');

        ctx.drawImage(img, 0, 0);
        const pngDataUrl = canvas.toDataURL('image/png');

        // SVGのソースコードを作成
        const svgContent = `
          <svg xmlns="http://www.w3.org/2000/svg" width="${img.width}" height="${img.height}">
            <image href="${pngDataUrl}" width="${img.width}" height="${img.height}" />
          </svg>
        `.trim();

        // SVGをBlob化してURLを生成
        const blob = new Blob([svgContent], { type: 'image/svg+xml' });
        downloadUrl = URL.createObjectURL(blob);
      } else {
        // === その他の形式（Canvas API） ===
        const canvas = canvasRef.current;
        if (!canvas) return;

        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        if (format === 'jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);
        const mimeType = `image/${format}`;
        downloadUrl = canvas.toDataURL(mimeType, 0.9);
      }

      // ダウンロード実行
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `oni01.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Blob URLの場合は解放が必要
      if (format === 'svg') {
        URL.revokeObjectURL(downloadUrl);
      }
    } catch (error) {
      console.error('画像の変換に失敗しちゃった...', error);
      alert('ごめんね、ダウンロードに失敗しちゃったみたい。');
    } finally {
      setIsConverting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-8 font-sans text-zinc-900 dark:bg-black dark:text-zinc-100">
      <main className="flex w-full max-w-3xl flex-col items-center gap-12 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">画像ダウンロードデモ</h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            好きな形式を選んで、鬼の画像をダウンロードしてみてね！
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-zinc-200 shadow-2xl dark:border-zinc-800">
          <Image
            src="/image/oni01.png"
            alt="鬼の画像 (Demo)"
            width={500}
            height={500}
            priority
            className="h-auto w-full max-w-[400px] object-cover"
          />
        </div>

        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as ImageFormat)}
            className="h-14 rounded-xl border border-zinc-200 bg-white px-4 text-lg font-medium text-zinc-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="png">PNG (背景透過)</option>
            <option value="jpeg">JPEG (軽量)</option>
            <option value="webp">WebP (最新)</option>
            <option value="svg">SVG (埋め込み)</option>
          </select>

          <button
            onClick={handleDownload}
            disabled={isConverting}
            className="group flex h-14 items-center gap-3 rounded-full bg-blue-600 px-8 text-lg font-semibold text-white transition-all hover:bg-blue-500 hover:shadow-lg active:scale-95 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {isConverting ? (
              <span className="flex items-center gap-2">
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                変換中...
              </span>
            ) : (
              <>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                  className="h-6 w-6 transition-transform group-hover:-translate-y-1"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                  />
                </svg>
                ダウンロード
              </>
            )}
          </button>
        </div>

        {/* 変換用の隠しキャンバス */}
        <canvas ref={canvasRef} className="hidden" />
      </main>
    </div>
  );
}
