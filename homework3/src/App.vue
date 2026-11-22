<script setup>
import SiteHeader from './SiteHeader.vue'
import SiteFooter from './SiteFooter.vue'
</script>

<!-- Ülesanded 2 ja 3: Header ja footer on ühised komponendid, mida kuvatakse mõlemal lehel. -->
<template>
  <SiteHeader />
  <!-- kuvatakse vastavalt aadressile kas avaleht või registreerimisleht -->
  <RouterView />
  <SiteFooter />
</template>
