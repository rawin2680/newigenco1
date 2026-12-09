export function useImageCropQueue() {
  const files = shallowRef<File[]>([])
  const index = ref(0)
  const current = computed(() => files.value[index.value])
  let prepared: File[] = []
  let finish: ((images: File[]) => void) | undefined

  function start(images: File[], onFinish: (images: File[]) => void) {
    if (!images.length || current.value) return
    prepared = []
    index.value = 0
    finish = onFinish
    files.value = images
  }

  function next(image?: File) {
    if (!current.value) return
    if (image) prepared.push(image)
    if (index.value + 1 < files.value.length) {
      index.value++
      return
    }
    const complete = finish
    const result = prepared
    files.value = []
    index.value = 0
    prepared = []
    finish = undefined
    if (result.length) complete?.(result)
  }

  return { current, index, files, start, next }
}
