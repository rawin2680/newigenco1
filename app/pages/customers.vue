<script setup lang="ts">
import { customersCopy as t } from '~/data/corporate'

const { public: pub } = useRuntimeConfig()
const clients = await useContent<ClientLogo[]>('clients', '/api/content/clients')
const list = await useContent<ProductList>('products', '/api/content/products')

// group = product name, in product order; only products that have clients
const groups = computed(() => list.value.products
  .map(p => ({ product: p, clients: clients.value.filter(c => c.productSlugs.includes(p.slug)) }))
  .filter(g => g.clients.length))

useSeoMeta({ title: t.title, description: t.lead, ogUrl: `${pub.siteUrl}/customers` })
</script>

<template>
  <div>
    <CorpPageHeader :title="t.title" :lead="t.lead" />
    <IgSection>
      <CorpClientLogos :clients="clients" />
    </IgSection>
    <IgSection v-if="groups.length" tone="soft">
      <h2 class="text-2xl font-bold text-fg">{{ t.byProduct }}</h2>
      <div v-for="g in groups" :key="g.product.slug" class="mt-10">
        <h3 class="text-lg font-bold text-fg">
          <NuxtLink :to="`/products/${g.product.slug}`" class="hover:text-accent-fg">
            {{ g.product.name }}<span v-if="g.product.altName" class="font-normal text-fg-muted"> · {{ g.product.altName }}</span>
          </NuxtLink>
        </h3>
        <ul class="mt-4 grid gap-2 text-sm text-fg-body sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="c in g.clients" :key="c.name">{{ c.name }}</li>
        </ul>
      </div>
    </IgSection>
  </div>
</template>
