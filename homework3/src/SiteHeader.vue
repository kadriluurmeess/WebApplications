<template>
  <!-- Ülesanne 2: ühine päis, mida kuvatakse mõlemal lehel -->
  <header>
    <!-- nav võimaldab liikuda avalehe ja registreerimislehe vahel -->
    <nav aria-label="Main navigation">
      <RouterLink to="/">Home</RouterLink>
      <span aria-hidden="true"> | </span>
      <RouterLink to="/contacts">Contacts</RouterLink>
    </nav>
  </header>
</template>