<template>
  <p
    role="status"
    class="mt-2 flex w-fit items-center gap-2 rounded-full border border-warning bg-muted py-1 pr-3 pl-2.5 text-[15px] font-semibold whitespace-nowrap text-warning"
  >
    <UIcon
      name="i-lucide-pointer"
      class="size-5"
    />
    <slot />
  </p>
</template>
