
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import App from '../App.vue'
import router from '../router'

describe('App', () => {
  it('mounts and displays the application layout', async () => {
    await router.push('/')
    await router.isReady()

    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), router],
      },
    })

    expect(wrapper.text()).toContain('Expense Tracker')
    expect(wrapper.text()).toContain('Dashboard')
    expect(wrapper.text()).toContain('Transactions')
    expect(wrapper.text()).toContain('Budgets')
    expect(wrapper.text()).toContain('Goals')
  })
})

