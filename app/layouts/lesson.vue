<template>
  <div>
    <a
      href="#written"
      class="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:rounded-lg focus:bg-muted focus:px-4 focus:py-2.5"
    >Read the lesson as text</a>
    <main
      id="main"
      class="flex min-h-dvh flex-col"
    >
      <slot />
    </main>
  </div>
</template>
