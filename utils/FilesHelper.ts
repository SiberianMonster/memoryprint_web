/**
 * Convert array of files to FileList object
 *
 * @param files Files for converting to FileList
 * @returns FileList with passed files
 */
export const makeFileListFromFiles = (files: File[]): FileList => {
  const dataTransfer = new DataTransfer()
  files.forEach((file) => {
    dataTransfer.items.add(file)
  })
  return dataTransfer.files
}

/**
 * Fetches files from urls and makes FileList object from fetched files
 *
 * @param urls Images urls
 * @returns FileList with files from passed urls
 */
export const makeFileListFromUrls = async (urls: string[]): Promise<FileList> => {
  const dataTransfer = new DataTransfer()
  for (let i = 0; i < urls.length; i++) {
    const res = await fetch(urls[i])
    const buf = await res.arrayBuffer()
    dataTransfer.items.add(new File([ buf ], guid() + '.png', { type: 'image/png' }))
  }
  return dataTransfer.files
}
