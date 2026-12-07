import { Filesystem, Directory } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

/**
 * Arquivos no app Android (Capacitor).
 *
 * O WebView do Android não faz download de Blob como o navegador, então no app:
 * - "Salvar" grava o arquivo em Documentos/Cotai (aparece no app Arquivos do celular);
 * - "Compartilhar" grava uma cópia temporária no cache e abre a janela de compartilhamento
 *   do Android (WhatsApp, e-mail, Drive...).
 *
 * Este módulo só é carregado no app nativo (import dinâmico), para não pesar na versão web.
 */

const FOLDER = 'Cotai'
export const SAVE_LOCATION = `Documentos/${FOLDER}`

/** Converte Blob em base64 puro (sem o prefixo "data:...;base64,"), formato pedido pelo Filesystem. */
function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

/** Android 9 ou anterior pede permissão para gravar em Documentos; nas versões novas já vem liberado. */
async function ensureStoragePermission() {
  try {
    const status = await Filesystem.checkPermissions()
    if (status.publicStorage === 'granted') return true
    const asked = await Filesystem.requestPermissions()
    return asked.publicStorage === 'granted'
  } catch {
    return false
  }
}

/** Acrescenta data e hora ao nome: "Orcamento-12.pdf" vira "Orcamento-12-20261207-1530.pdf". */
function withTimestamp(fileName) {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
  const dot = fileName.lastIndexOf('.')
  return dot > 0 ? `${fileName.slice(0, dot)}-${stamp}${fileName.slice(dot)}` : `${fileName}-${stamp}`
}

/**
 * Salva o arquivo em Documentos/Cotai.
 * Se já existir um arquivo com o mesmo nome que o app não pode sobrescrever
 * (ex.: criado antes de reinstalar o app), salva com data e hora no nome.
 * Retorna { uri, fileName, location }.
 */
export async function saveToDocuments(blob, fileName) {
  if (!(await ensureStoragePermission())) {
    throw new Error('Permissão para salvar arquivos negada.')
  }
  const data = await blobToBase64(blob)
  const write = (name) =>
    Filesystem.writeFile({ path: `${FOLDER}/${name}`, data, directory: Directory.Documents, recursive: true })

  try {
    const { uri } = await write(fileName)
    return { uri, fileName, location: SAVE_LOCATION }
  } catch (err) {
    console.warn('Não foi possível gravar com o nome original, tentando com data e hora:', err)
    const altName = withTimestamp(fileName)
    const { uri } = await write(altName)
    return { uri, fileName: altName, location: SAVE_LOCATION }
  }
}

/**
 * Abre a janela de compartilhamento do Android com o arquivo.
 * Retorna 'shared' ou 'cancelled'.
 */
export async function shareFile(blob, fileName, { title, text, dialogTitle } = {}) {
  const data = await blobToBase64(blob)
  const { uri } = await Filesystem.writeFile({
    path: `compartilhar/${fileName}`,
    data,
    directory: Directory.Cache,
    recursive: true
  })
  try {
    await Share.share({ title, text, files: [uri], dialogTitle: dialogTitle || title })
    return 'shared'
  } catch (err) {
    // O plugin rejeita com "Share canceled" quando a pessoa fecha a janela sem escolher
    if (/cancel/i.test(err?.message || '')) return 'cancelled'
    throw err
  }
}
