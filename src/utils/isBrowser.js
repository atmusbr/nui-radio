/**
 * Detecta se a NUI roda num navegador comum (dev), não dentro do CEF do FiveM.
 * No CEF existe `window.invokeNative`; no navegador não. Usado para gatear o
 * mock de ambiente sem afetar nem o build de produção nem a UI rodando no jogo.
 * @returns {boolean}
 */
export default function isBrowser() {
  return typeof window !== "undefined" && !window.invokeNative;
}
