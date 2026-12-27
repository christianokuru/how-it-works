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
          to="/lessons"
          color="neutral"
          variant="outline"
        >
          All lessons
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
        <p class="mt-2">
          Handwriting:
          <a
            href="https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits"
            class="underline underline-offset-2 hover:text-default"
          >UCI Optical Recognition of Handwritten Digits</a>,
          by E. Alpaydin and C. Kaynak,
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            class="underline underline-offset-2 hover:text-default"
          >CC BY 4.0</a>.
          We use 1,250 of the drawings.
        </p>
      </UContainer>
    </footer>
  </div>
</template>
