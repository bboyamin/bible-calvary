import './styles.css'
import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { GlassLens } from '@/components/liquid-glass/glass-lens'

type TabId = 'bible' | 'reels' | 'meditation' | 'hymn' | 'saved'

type TabDef = {
  id: TabId
  label: string
  path: string
}

const TABS: readonly TabDef[] = [
  {
    id: 'bible',
    label: '성경',
    path: 'M 19.03 11.81 L 18.75 11.72 L 18.38 12.00 L 18.38 19.03 L 18.09 19.31 L 14.34 19.22 L 14.34 16.50 L 14.25 16.03 L 13.88 15.38 L 13.69 15.28 L 13.03 15.28 L 12.84 15.38 L 12.94 15.56 L 13.22 15.75 L 13.50 16.31 L 13.50 19.78 L 13.59 19.97 L 13.97 20.16 L 18.09 20.16 L 18.66 19.97 L 19.03 19.59 L 19.12 19.41 Z M 17.16 5.25 L 16.50 5.25 L 16.41 5.44 L 16.31 7.31 L 12.19 3.75 L 11.81 3.75 L 7.78 7.12 L 5.06 9.56 L 4.41 10.03 L 2.34 11.91 L 2.34 12.19 L 2.53 12.38 L 2.81 12.47 L 3.38 12.09 L 11.91 4.69 L 12.09 4.69 L 16.41 8.44 L 16.41 10.12 L 16.31 10.59 L 16.03 11.34 L 15.66 11.91 L 14.72 12.75 L 13.97 13.12 L 12.66 13.50 L 12.38 13.50 L 12.47 10.31 L 14.53 10.22 L 14.44 9.56 L 12.38 9.47 L 12.28 7.59 L 11.91 7.50 L 11.81 7.59 L 11.62 7.59 L 11.53 9.56 L 9.56 9.56 L 9.38 9.75 L 9.47 10.31 L 11.44 10.31 L 11.62 10.50 L 11.62 13.78 L 11.34 14.06 L 11.06 14.16 L 10.12 15.09 L 9.75 15.84 L 9.66 16.22 L 9.56 19.31 L 5.81 19.31 L 5.62 19.12 L 5.62 12.00 L 5.44 11.81 L 4.97 11.81 L 4.78 12.09 L 4.78 19.22 L 4.88 19.50 L 5.16 19.88 L 5.44 20.06 L 5.81 20.16 L 10.03 20.16 L 10.41 19.88 L 10.41 16.59 L 10.69 15.75 L 10.88 15.47 L 11.72 14.72 L 12.28 14.44 L 14.25 13.88 L 15.56 13.12 L 16.31 12.38 L 16.88 11.44 L 17.16 10.50 L 17.16 9.84 L 17.34 9.28 L 18.19 9.94 L 18.84 10.59 L 19.50 11.06 L 20.81 12.28 L 21.47 12.38 L 21.56 11.91 L 21.47 11.72 L 18.56 9.28 L 17.16 7.97 L 17.25 5.44 Z',
  },
  {
    id: 'reels',
    label: '말씀카드',
    path: 'M 4.97 2.91 L 4.50 3.47 L 4.22 4.03 L 4.03 4.88 L 4.03 18.84 L 4.31 19.97 L 4.59 20.44 L 5.25 21.09 L 6.19 21.47 L 17.81 21.47 L 18.94 20.91 L 19.59 20.06 L 19.88 19.12 L 19.88 4.59 L 19.69 3.94 L 19.31 3.28 L 18.56 2.62 L 17.91 2.34 L 17.34 2.25 L 6.56 2.25 L 5.72 2.44 Z M 5.81 3.28 L 6.19 3.09 L 6.66 3.00 L 17.34 3.00 L 18.00 3.19 L 18.75 3.84 L 18.94 4.12 L 19.12 4.78 L 19.12 19.03 L 18.75 19.97 L 18.38 20.34 L 17.62 20.72 L 6.28 20.72 L 5.72 20.44 L 5.16 19.88 L 4.88 19.31 L 4.78 18.66 L 4.88 5.81 L 4.78 5.06 L 4.88 4.97 L 4.88 4.41 L 5.06 4.03 Z M 8.91 17.06 L 9.00 17.44 L 9.47 17.62 L 9.84 17.53 L 13.78 17.62 L 14.81 17.53 L 15.00 17.34 L 15.00 17.06 L 14.81 16.88 L 9.09 16.88 Z M 7.12 15.28 L 7.22 15.47 L 7.41 15.56 L 16.50 15.56 L 16.69 15.47 L 16.78 15.00 L 16.69 14.81 L 7.31 14.81 L 7.12 15.00 Z M 12.09 6.19 L 11.72 6.28 L 11.53 7.78 L 11.62 7.97 L 10.12 8.06 L 9.94 8.16 L 9.94 8.81 L 10.22 8.91 L 11.62 9.00 L 11.62 12.28 L 11.81 12.47 L 12.28 12.38 L 12.38 12.19 L 12.56 8.81 L 13.78 8.91 L 14.06 8.72 L 14.16 8.44 L 13.88 8.06 L 12.38 7.97 L 12.38 6.56 Z',
  },
  {
    id: 'meditation',
    label: '말씀묵상',
    path: 'M 3.28 11.16 L 3.28 20.34 L 3.38 20.53 L 3.56 20.62 L 10.12 20.72 L 10.41 21.09 L 11.06 21.47 L 11.44 21.56 L 12.38 21.56 L 13.12 21.28 L 13.78 20.62 L 20.25 20.62 L 20.53 20.34 L 20.53 11.25 L 20.44 11.06 L 20.25 10.97 L 19.12 10.88 L 19.12 9.84 L 19.03 9.66 L 18.38 9.38 L 17.16 9.09 L 15.09 9.09 L 13.41 9.56 L 12.66 9.94 L 12.00 10.50 L 11.81 10.50 L 10.97 9.84 L 9.56 9.28 L 8.72 9.09 L 6.66 9.09 L 4.88 9.56 L 4.69 9.75 L 4.59 10.97 L 3.47 10.97 Z M 4.03 11.62 L 4.69 11.72 L 4.69 18.84 L 4.88 19.03 L 5.25 19.03 L 6.00 18.75 L 7.12 18.56 L 8.25 18.56 L 8.91 18.66 L 10.22 19.03 L 11.06 19.50 L 11.81 20.06 L 12.19 19.97 L 13.41 19.12 L 14.44 18.75 L 15.47 18.56 L 16.69 18.56 L 17.34 18.66 L 18.47 19.03 L 19.03 18.94 L 19.12 18.75 L 19.22 11.62 L 19.88 11.72 L 19.78 19.97 L 13.31 20.06 L 12.75 20.72 L 12.28 20.91 L 11.53 20.91 L 10.88 20.62 L 10.50 20.06 L 10.31 19.97 L 3.94 19.88 Z M 18.28 10.03 L 18.47 10.22 L 18.28 18.28 L 17.44 18.00 L 16.41 17.91 L 14.81 18.00 L 13.31 18.47 L 12.75 18.75 L 12.56 18.94 L 12.19 18.94 L 12.19 11.16 L 12.84 10.59 L 13.50 10.22 L 15.00 9.75 L 16.41 9.66 L 17.25 9.75 Z M 5.53 10.03 L 6.09 9.84 L 7.41 9.66 L 8.81 9.75 L 9.84 10.03 L 10.78 10.50 L 11.44 10.97 L 11.44 19.03 L 10.31 18.38 L 9.00 18.00 L 7.59 17.91 L 5.34 18.19 L 5.34 10.22 Z M 15.28 5.91 L 15.09 6.09 L 15.09 7.78 L 15.28 7.97 L 15.47 7.97 L 15.66 7.88 L 15.75 7.69 L 15.75 6.19 L 15.66 6.00 Z M 16.12 4.97 L 16.12 5.25 L 16.31 5.44 L 18.00 5.44 L 18.19 5.25 L 18.09 4.88 L 17.91 4.88 L 17.81 4.78 L 16.50 4.78 Z M 12.66 4.97 L 12.75 5.44 L 14.62 5.34 L 14.72 5.16 L 14.62 4.97 L 13.03 4.78 Z M 15.28 2.34 L 15.09 2.53 L 15.09 4.22 L 15.28 4.41 L 15.47 4.41 L 15.66 4.31 L 15.75 4.12 L 15.75 2.62 L 15.66 2.44 Z',
  },
  {
    id: 'hymn',
    label: '찬송가',
    path: 'M 20.53 2.25 L 19.22 2.44 L 13.78 3.66 L 12.56 4.03 L 9.56 4.59 L 8.72 4.88 L 8.62 5.06 L 8.53 16.88 L 7.78 16.41 L 7.12 16.22 L 5.81 16.22 L 5.16 16.41 L 4.03 17.06 L 3.66 17.44 L 3.28 18.00 L 3.09 18.56 L 3.09 19.59 L 3.47 20.44 L 4.03 21.00 L 4.97 21.47 L 5.44 21.56 L 6.66 21.56 L 7.41 21.38 L 8.34 20.81 L 8.91 20.25 L 9.28 19.69 L 9.47 18.94 L 9.56 9.19 L 9.94 9.19 L 10.78 8.91 L 14.16 8.25 L 15.75 7.78 L 17.44 7.41 L 18.75 7.22 L 19.59 6.94 L 19.97 7.03 L 19.78 13.88 L 19.22 13.50 L 18.09 13.22 L 17.44 13.22 L 16.31 13.50 L 15.38 14.06 L 14.72 14.81 L 14.34 15.75 L 14.34 16.50 L 14.62 17.25 L 15.28 18.00 L 15.94 18.38 L 16.59 18.56 L 18.09 18.56 L 18.75 18.38 L 19.31 18.09 L 20.25 17.25 L 20.53 16.78 L 20.72 16.22 L 20.72 2.44 Z M 7.88 17.34 L 8.53 18.09 L 8.62 18.38 L 8.62 19.03 L 8.25 19.78 L 7.88 20.16 L 7.31 20.53 L 6.28 20.81 L 5.34 20.72 L 4.69 20.44 L 4.03 19.78 L 3.84 19.22 L 3.94 18.56 L 4.12 18.19 L 4.88 17.44 L 5.72 17.06 L 6.38 16.97 L 7.22 17.06 Z M 18.38 14.06 L 18.94 14.25 L 19.22 14.44 L 19.69 14.91 L 19.88 15.28 L 19.88 16.22 L 19.50 16.88 L 18.66 17.53 L 17.72 17.81 L 16.97 17.81 L 16.50 17.72 L 15.94 17.44 L 15.28 16.78 L 15.19 16.50 L 15.19 15.66 L 15.38 15.28 L 16.22 14.44 L 16.59 14.25 L 17.25 14.06 Z M 19.97 3.28 L 19.97 5.91 L 19.59 6.19 L 17.06 6.66 L 13.78 7.50 L 10.78 8.06 L 9.56 8.44 L 9.56 5.44 L 12.47 4.88 L 14.53 4.31 L 16.69 3.94 L 19.50 3.19 Z',
  },
  {
    id: 'saved',
    label: '보관함',
    path: 'M 5.34 2.53 L 4.88 3.09 L 3.66 5.44 L 2.44 7.50 L 2.44 20.34 L 2.72 21.00 L 3.00 21.28 L 3.66 21.56 L 20.16 21.56 L 20.81 21.28 L 21.19 20.91 L 21.38 20.53 L 21.47 20.06 L 21.38 7.50 L 18.66 2.62 L 17.91 2.34 L 5.91 2.34 Z M 9.47 8.16 L 14.44 8.25 L 14.34 15.19 L 12.19 13.22 L 11.91 13.12 L 11.16 13.69 L 10.31 14.53 L 9.38 15.09 Z M 20.62 8.25 L 20.62 20.16 L 20.16 20.72 L 3.75 20.72 L 3.38 20.44 L 3.28 20.25 L 3.38 8.16 L 8.62 8.25 L 8.62 16.41 L 9.00 16.69 L 9.38 16.50 L 11.81 14.25 L 12.00 14.25 L 14.62 16.59 L 15.19 16.50 L 15.28 16.31 L 15.38 8.16 L 19.59 8.06 Z M 3.56 7.12 L 3.94 6.66 L 4.31 5.81 L 4.78 5.16 L 5.62 3.47 L 5.91 3.19 L 17.91 3.19 L 18.28 3.56 L 18.66 4.22 L 19.22 5.44 L 20.06 6.94 L 20.16 7.31 L 3.75 7.31 Z',
  },
]

function getActiveTabFromDom(): TabId {
  const active = document.querySelector('.app-tabbar:not(.glass-tabbar-host) .tab-item.active')
  const tab = active?.getAttribute('data-tab') as TabId | null
  return tab && TABS.some((t) => t.id === tab) ? tab : 'bible'
}

function LiquidGlassTabBar() {
  const [activeTab, setActiveTab] = useState<TabId>(getActiveTabFromDom)
  const [hidden, setHidden] = useState(false)
  const [savedCount, setSavedCount] = useState<string>('')

  useEffect(() => {
    const legacyNav = document.querySelector('.app-tabbar:not(.glass-tabbar-host)') as HTMLElement | null
    if (!legacyNav) return

    const hideLegacy = () => {
      legacyNav.style.setProperty('display', 'none', 'important')
      legacyNav.style.setProperty('visibility', 'hidden', 'important')
      legacyNav.style.setProperty('opacity', '0', 'important')
      legacyNav.style.setProperty('pointer-events', 'none', 'important')
    }
    hideLegacy()

    const syncFromLegacy = () => {
      hideLegacy()
      setActiveTab(getActiveTabFromDom())
      setHidden(
        legacyNav.classList.contains('nav-hidden') ||
        document.body.classList.contains('bible-reels-open'),
      )
      const badge = document.getElementById('unread-badge-saved')
      if (badge && !badge.classList.contains('hidden')) {
        setSavedCount(badge.textContent?.trim() || '')
      } else {
        setSavedCount('')
      }
    }

    syncFromLegacy()
    const observer = new MutationObserver(syncFromLegacy)
    observer.observe(legacyNav, {
      attributes: true,
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: ['class', 'style'],
    })

    const bodyObserver = new MutationObserver(syncFromLegacy)
    bodyObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => {
      observer.disconnect()
      bodyObserver.disconnect()
    }
  }, [])

  const handleSelect = (tabId: TabId) => {
    // Reels opens a modal rather than switching active tab permanently,
    // but we still animate the lens briefly if desired, or let app.switchTab drive it.
    if (tabId !== 'reels') {
      setActiveTab(tabId)
    }
    const appInstance = (window as unknown as { app?: { switchTab?: (id: string) => void } }).app
    if (appInstance && typeof appInstance.switchTab === 'function') {
      appInstance.switchTab(tabId)
    }
  }

  return (
    <div className={`glass-tabbar-shell${hidden ? ' nav-hidden' : ''}`}>
      <nav
        role="tablist"
        aria-label="메인 내비게이션"
        data-glass-host=""
        className="glass-tabbar-dock glass-tabbar-host relative isolate"
      >
        <GlassLens value={activeTab} />
        {TABS.map((tab) => {
          const selected = activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-tab={tab.id}
              onClick={() => handleSelect(tab.id)}
              className={`glass-tabbar-btn transition-colors duration-200 [[data-glass-moving]_&]:transition-none ${
                selected
                  ? 'text-[#10323B] dark:text-white [[data-glass-traveling]_&]:text-[#5C7076] dark:[[data-glass-traveling]_&]:text-neutral-300'
                  : 'text-[#5C7076] hover:text-[#10323B] dark:text-neutral-300/80 dark:hover:text-white'
              }`}
            >
              {selected && (
                <span
                  data-glass-highlight=""
                  className="pointer-events-none absolute inset-0 rounded-full bg-white shadow-xs dark:bg-[#1E4B57] [[data-glass-moving]_&]:opacity-0"
                />
              )}
              <span className="glass-tabbar-btn-inner">
                <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" clipRule="evenodd" d={tab.path} />
                </svg>
                <span className="glass-tabbar-label">{tab.label}</span>
              </span>
              {tab.id === 'saved' && savedCount && savedCount !== '0' && (
                <span
                  className="pointer-events-none absolute top-1 right-2 z-30 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D6A57C] px-1 text-[10px] font-bold text-[#10323B]"
                >
                  {savedCount}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

function mountLiquidGlassUI() {
  const existing = document.getElementById('calvary-glass-ui-root')
  if (existing) return

  const rootEl = document.createElement('div')
  rootEl.id = 'calvary-glass-ui-root'
  document.body.appendChild(rootEl)
  document.body.classList.add('glass-ui-active')

  createRoot(rootEl).render(
    <React.StrictMode>
      <LiquidGlassTabBar />
    </React.StrictMode>,
  )
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountLiquidGlassUI)
} else {
  mountLiquidGlassUI()
}
