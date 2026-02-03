<script setup>
</script>

<template>
  <div class="app-container">
    <header>
      <div class="header-content">
        <h1>ProfileProof</h1>
        <nav>
          <router-link to="/">Home</router-link>
          <router-link to="/submit" class="submit-btn">Submit Report!</router-link>
        </nav>
      </div>
    </header>
    <main>
      <router-view />
    </main>
  </div>
</template>

<style>
.app-container {
  min-height: 100vh;
  background-color: var(--linkedin-bg);
}

header {
  max-width: 900px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.header-content {
  background-color: white;
  border-bottom: 1px solid var(--linkedin-border);
  padding: 0.5rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 0 0 8px 8px;
}

header h1 {
  margin: 0;
  font-size: 1.125rem;
  font-weight: 600;
  color: var(--linkedin-blue);
  letter-spacing: -0.01em;
}

nav {
  display: flex;
  gap: 0;
  margin: 0;
}

nav a {
  color: rgba(0, 0, 0, 0.6);
  text-decoration: none;
  padding: 1rem 0.75rem;
  transition: all 0.2s ease;
  font-weight: 400;
  font-size: 0.875rem;
  position: relative;
  display: flex;
  align-items: center;
  min-height: 52px;
}

nav a::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--linkedin-black);
  transform: scaleX(0);
  transition: transform 0.2s ease;
}

nav a:hover {
  color: var(--linkedin-black);
}

nav a.router-link-active {
  color: var(--linkedin-black);
  font-weight: 600;
}

nav a.router-link-active::after {
  transform: scaleX(1);
}

nav a.submit-btn {
  color: #d32f2f;
  font-weight: 700;
}

nav a.submit-btn:hover {
  color: #b71c1c;
}

nav a.submit-btn.router-link-active {
  color: #d32f2f;
}

main {
  max-width: 900px;
  margin: 0 auto;
  padding: 1.5rem 1.5rem;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    padding: 0.75rem 1rem;
  }

  header h1 {
    font-size: 1rem;
    margin-bottom: 0.5rem;
  }

  nav {
    width: 100%;
  }

  nav a {
    padding: 0.75rem 0.5rem;
    min-height: auto;
  }

  main {
    padding: 1rem;
  }
}
</style>
