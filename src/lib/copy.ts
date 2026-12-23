/** 复制文字。浏览器不让用剪贴板时，选中 source 再试一次；还不行就留着选中的状态，让访客自己复制 */
export async function copy(text: string, source: HTMLElement) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    source.hidden = false;
    getSelection()!.selectAllChildren(source);
    return document.execCommand('copy');
  }
}
