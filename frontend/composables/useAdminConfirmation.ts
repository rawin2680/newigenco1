import { inject, onBeforeUnmount, provide, shallowRef, type InjectionKey } from 'vue'

type Confirmation = {
  title: string
  message: string
  confirmLabel?: string
  destructive?: boolean
}

type Ask = (confirmation: Confirmation) => Promise<boolean>
const confirmationKey: InjectionKey<Ask> = Symbol('adminConfirmation')

export function provideAdminConfirmation() {
  const pendingConfirmation = shallowRef<Confirmation | null>(null)
  let resolve: ((confirmed: boolean) => void) | undefined

  function settleConfirmation(confirmed: boolean) {
    const finish = resolve
    resolve = undefined
    pendingConfirmation.value = null
    finish?.(confirmed)
  }

  const confirmAdminAction: Ask = confirmation => {
    if (pendingConfirmation.value) return Promise.resolve(false)
    return new Promise<boolean>(finish => {
      resolve = finish
      pendingConfirmation.value = confirmation
    })
  }

  provide(confirmationKey, confirmAdminAction)
  onBeforeUnmount(() => settleConfirmation(false))
  return { confirmAdminAction, pendingConfirmation, settleConfirmation }
}

export function useAdminConfirmation() {
  const confirm = inject(confirmationKey)
  if (!confirm) throw new Error('Missing admin confirmation provider')
  return confirm
}
