<script setup lang="ts">
const { site } = useAppConfig()

usePageMeta({
  title: 'Go inside a topic and see how it works',
  description: site.description,
  about: { '@type': 'WebSite', 'name': site.name, 'description': site.description },
})

/** What school often felt like, next to what happens here. */
const differences = [
  { school: 'You read that it happens.', here: 'You watch it happen, one step at a time.' },
  { school: 'You memorise the numbers.', here: 'You change the numbers and see what moves.' },
  { school: 'You’re told to just accept it.', here: 'You tap “Why?” and get a real answer.' },
]
</script>

<template>
  <div>
    <UContainer class="grid max-w-6xl items-center gap-x-16 gap-y-14 pt-12 pb-16 md:grid-cols-2 md:py-24">
      <div>
        <h1 class="text-[34px] leading-[1.08] font-semibold text-balance text-highlighted sm:text-5xl">
          {{ site.promise }}
        </h1>
        <p class="mt-4 max-w-prose text-lg text-toned">
          Many of us learned the theory and never saw the real thing happen. That made simple topics feel hard. So we built a place where you can step inside a topic and try it yourself.
        </p>
        <div class="mt-7 grid gap-3 sm:flex sm:items-center sm:gap-5">
          <UButton
            to="/subjects"
            size="xl"
          >
            Choose a subject
          </UButton>
          <p class="text-center text-muted sm:text-left">
            Free during early access
          </p>
        </div>
      </div>

      <section aria-labelledby="difference">
        <h2
          id="difference"
          class="text-2xl font-semibold text-highlighted"
        >
          What’s different here
        </h2>
        <ul class="mt-5 divide-y divide-default border-y border-default">
          <li
            v-for="{ school, here } in differences"
            :key="here"
            class="py-4"
          >
            <p class="text-muted">
              In school: {{ school }}
            </p>
            <p class="mt-1 text-lg leading-snug font-semibold text-primary">
              Here: {{ here }}
            </p>
          </li>
        </ul>
        <p class="mt-5 text-muted">
          Lessons run on your own device. Once you’ve opened one, it works again without data.
        </p>
      </section>
    </UContainer>
  </div>
</template>
