<script setup lang="ts">
const { site } = useAppConfig()

useHead({ titleTemplate: title => title ? `${title} | ${site.name}` : site.name })
useSeoMeta({ description: site.description, ogSiteName: site.name })
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
