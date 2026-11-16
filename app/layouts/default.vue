<template>
  <div class="flex min-h-screen flex-col">
    <AppHeader />
    <main id="main" class="grow pt-16">
      <slot />
    </main>
    <AppFooter />
  </div>
</template>
