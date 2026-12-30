export default defineNuxtPlugin((nuxtApp) => {
  const store = useNotesStore()

  nuxtApp.hook('app:mounted', () => {
    store.syncStorageOnMount()
  })
})
