import { domToCanvas } from 'modern-screenshot';

const PROBE_FILE = () => new File([new Uint8Array(1)], 'probe.png', { type: 'image/png' });

/** 是否支援帶圖片的通用分享（Web Share API Level 2） */
export function canShareImage(): boolean {
  if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) return false;
  try {
    return navigator.canShare({ files: [PROBE_FILE()] });
  } catch {
    return false;
  }
}

/**
 * 擷取 el 從頂端到 cutY（相對 el 的像素）的畫面，回傳 PNG 檔。
 * 帶有 data-no-shot 屬性的元素在截圖裡隱形，但保留原本佔的位置，版面才會跟畫面一致。
 */
export async function captureTop(el: HTMLElement, cutY: number, name: string): Promise<File> {
  const scale = Math.min(2, window.devicePixelRatio || 1);
  const full = await domToCanvas(el, {
    scale,
    backgroundColor: '#000000',
    onCloneEachNode: (node) => {
      if (node instanceof HTMLElement && node.hasAttribute('data-no-shot')) {
        node.style.visibility = 'hidden';
      }
    },
  });
  const h = Math.max(1, Math.round(Math.min(cutY, el.clientHeight) * scale));
  const out = document.createElement('canvas');
  out.width = full.width;
  out.height = h;
  out.getContext('2d')?.drawImage(full, 0, 0, full.width, h, 0, 0, full.width, h);
  const blob = await new Promise<Blob | null>((resolve) => {
    out.toBlob(resolve, 'image/png');
  });
  if (!blob) throw new Error('capture failed');
  return new File([blob], name, { type: 'image/png' });
}

/** 呼叫系統分享；使用者取消或失敗時回傳 false，不拋錯 */
export async function shareImage(file: File, text: string, url: string): Promise<boolean> {
  try {
    await navigator.share({ files: [file], text: `${text}\n${url}` });
    return true;
  } catch {
    return false;
  }
}
