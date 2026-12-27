<script setup lang="ts">
const { site } = useAppConfig()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:p-4"
    >Skip to content</a>
    <header class="border-b border-default">
      <UContainer class="flex h-16 items-center justify-between gap-4">
        <NuxtLink
          to="/"
          class="py-3 font-semibold text-highlighted"
        >{{ site.name }}</NuxtLink>
        <UButton
          to="/subjects"
          color="neutral"
          variant="outline"
        >
          Subjects
        </UButton>
      </UContainer>
    </header>
    <main
      id="main"
      class="flex-1"
    >
      <slot />
    </main>
    <footer class="border-t border-default py-8 text-sm text-muted">
      <UContainer>
        <p>Free during early access.</p>
      </UContainer>
    </footer>
  </div>
</template>
