
<template>
  <footer class="site-footer">
    <div class="footer-container">
      <span>© 2026 Expense Tracker</span>
      <span>M1 Frontend Prototype</span>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid #e5e5e5;
  margin-top: 32px;
}

.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 18px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  color: #888;
  font-size: 12px;
}

@media (max-width: 600px) {
  .footer-container {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

