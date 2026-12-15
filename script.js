(function () {
  var root = document.documentElement;
  var themeToggle = document.getElementById('theme-toggle');

  var themeLabel = themeToggle ? themeToggle.querySelector('.theme-label') : null;

  function syncThemeLabel() {
    if (!themeToggle) return;
    var text = root.getAttribute('data-theme') === 'dark' ? 'Light' : 'Dark';
    if (themeLabel) {
      themeLabel.textContent = text;
    } else {
      themeToggle.textContent = text;
    }
  }

  syncThemeLabel();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      if (next === 'dark') {
        root.setAttribute('data-theme', 'dark');
      } else {
        root.removeAttribute('data-theme');
      }
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch (e) {}
      syncThemeLabel();
    });
  }

  /* Subtle mouse-tracking spotlight highlight on cards */
  document.querySelectorAll('.spotlight-card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
    });
  });

  /* Active nav pill highlight on scroll */
  var navLinks = Array.from(document.querySelectorAll('.nav-pill[href^="#"]'));
  var navSections = navLinks
    .map(function (link) {
      return document.querySelector(link.getAttribute('href'));
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length > 0) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var targetHash = '#' + entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.toggle('is-active', link.getAttribute('href') === targetHash);
          });
        });
      },
      { rootMargin: '-20% 0px -65% 0px' }
    );

    navSections.forEach(function (sec) {
      navObserver.observe(sec);
    });

    window.addEventListener('scroll', function () {
      if (window.scrollY < 80) {
        navLinks.forEach(function (link) {
          link.classList.remove('is-active');
        });
      }
    }, { passive: true });
  }

  /* Graceful fallback if CI badge SVG cannot load offline */
  document.querySelectorAll('.ci-badge').forEach(function (img) {
    img.addEventListener('error', function () {
      var span = document.createElement('span');
      span.className = 'ci-fallback';
      span.textContent = 'Workflow';
      img.replaceWith(span);
    });
  });

  /* Project domain filter */
  var filterButtons = document.querySelectorAll('.filter-btn');
  var projectTiles = document.querySelectorAll('.project-tile');

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var target = button.getAttribute('data-filter');
      filterButtons.forEach(function (btn) {
        btn.classList.toggle('is-active', btn === button);
      });
      projectTiles.forEach(function (tile) {
        tile.classList.remove('anim-in');
        tile.hidden = target !== 'all' && tile.getAttribute('data-category') !== target;
      });
    });
  });

  /* Clipboard email copy */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      try {
        var ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (ok) resolve();
        else reject(new Error('Copy failed'));
      } catch (err) {
        document.body.removeChild(textarea);
        reject(err);
      }
    });
  }

  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    var labelTarget = btn.querySelector('span') || btn;
    var originalText = labelTarget.textContent.trim();
    var resetTimer = null;

    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-copy-email');
      copyText(email)
        .then(function () {
          labelTarget.textContent = 'Copied';
          clearTimeout(resetTimer);
          resetTimer = setTimeout(function () {
            labelTarget.textContent = originalText;
          }, 1800);
        })
        .catch(function () {
          window.location.href = 'mailto:' + email;
        });
    });
  });

  /* Case-Study / Role Slide-Over Drawer Data */
  var DRAWER_DATA = {
    api: {
      kicker: 'API Automation · Java 21',
      title: 'Java API Automation Framework',
      primaryLabel: 'Open Repository ↗',
      primaryUrl: 'https://github.com/sksharma903231/java-api-automation-framework',
      reportLabel: 'Live Allure Report ↗',
      reportUrl: 'https://sksharma903231.github.io/java-api-automation-framework/',
      secondaryLabel: 'View CI Workflow ↗',
      secondaryUrl: 'https://github.com/sksharma903231/java-api-automation-framework/actions/workflows/api-tests.yml',
      tabLabels: {
        scope: 'Scope & Challenges',
        architecture: 'Architecture',
        ci: 'CI & Commands'
      },
      tabs: {
        scope: [
          {
            heading: 'What It Tests',
            text: 'Validates REST endpoints for authentication, users, products, and shopping carts using REST Assured and TestNG (115 offline mock tests + 49 live integration & contract tests).',
            list: [
              'AuthServiceTest: login token generation, valid/invalid credential handling',
              'UserServiceTest & ProductServiceTest: CRUD queries, pagination, boundary IDs via JSON @DataProvider',
              'CartServiceTest: cart retrieval and user-cart workflows',
              'JsonSchemaValidationTest: validates response payloads against Draft-07 JSON schemas'
            ]
          },
          {
            heading: 'Engineering Challenges Solved',
            list: [
              'Separated deterministic local tests (-Poffline via LocalHttpTestServer) from live DummyJSON integration tests (-Pintegration) so CI pushes never fail on third-party rate limits',
              'Built SensitiveDataRedactionFilter to mask passwords and Bearer tokens in Allure/Log4j logs',
              'Enforced host allowlisting and stateless RequestSpecification factories for safe parallel execution'
            ]
          }
        ],
        architecture: [
          {
            heading: '4-Layer Package Structure',
            code:
              'src/main/java/com/sksharma/api/\n' +
              '├── config/ConfigManager.java\n' +
              '├── clients/\n' +
              '│   ├── RequestSpecFactory.java\n' +
              '│   ├── ResponseSpecFactory.java\n' +
              '│   └── ApiClient.java\n' +
              '├── filters/SensitiveDataRedactionFilter.java\n' +
              '├── models/{auth,users,products,carts}/*.java\n' +
              '└── services/{Auth,User,Product,Cart}Service.java\n\n' +
              'src/test/java/com/sksharma/api/tests/\n' +
              '├── services/{Auth,User,Product,Cart}ServiceTest.java\n' +
              '├── schemas/JsonSchemaValidationTest.java\n' +
              '└── resources/schemas/*.json'
          }
        ],
        ci: [
          {
            heading: 'GitHub Actions (api-tests.yml)',
            list: [
              'Runs deterministic -Poffline suite on every push/PR (plus workflow_dispatch for integration or all)',
              'Generates Allure HTML report via mvn allure:report',
              'Auto-publishes the latest Allure Report to GitHub Pages'
            ]
          },
          {
            heading: 'Local Execution',
            code: 'mvn clean test -Poffline\nmvn clean test -Pintegration\nmvn allure:serve'
          }
        ]
      }
    },
    ui: {
      kicker: 'UI Automation · Selenium WebDriver',
      title: 'E-Commerce UI Automation (Decathlon India)',
      primaryLabel: 'Open Repository ↗',
      primaryUrl: 'https://github.com/sksharma903231/ecommerce-ui-automation',
      reportLabel: 'Live ExtentReport ↗',
      reportUrl: 'https://sksharma903231.github.io/ecommerce-ui-automation/',
      secondaryLabel: 'View CI Workflow ↗',
      secondaryUrl: 'https://github.com/sksharma903231/ecommerce-ui-automation/actions/workflows/selenium-tests.yml',
      tabLabels: {
        scope: 'Scope & Challenges',
        architecture: 'Architecture',
        ci: 'CI & Commands'
      },
      tabs: {
        scope: [
          {
            heading: '9 Product-Discovery Scenarios (11 TestNG Runs)',
            text: 'Automates high-value storefront discovery workflows on Decathlon India without relying on brittle sleeps.',
            list: [
              'Keyword search, DataProvider query variations, and no-results state validation',
              'Brand (Adidas) and gender (Men) facet filtering plus filter reset verification',
              'Category navigation (Men -> Running Shoes), PDP price/title parity, browser back/refresh/forward, and price sorting'
            ]
          },
          {
            heading: 'Flakiness & Live-Site Challenges Solved',
            list: [
              'Prevented StaleElementReferenceException on SPA rerenders by extracting listing card snapshots via JS in productResults() and using elementFromPoint unobstructed checks',
              'Fixed substring facet matching bug ("women".contains("men")) using word-boundary regex matching in selectFacet()',
              'Handled single live multi-variant SKU price anomalies in price-sort assertions while still enforcing sort direction'
            ]
          }
        ],
        architecture: [
          {
            heading: 'Page Object Model (POM) Layout',
            code:
              'src/main/java/com/sksharma/automation/\n' +
              '├── config/ConfigReader.java\n' +
              '├── driver/DriverFactory.java       (ThreadLocal<WebDriver>)\n' +
              '├── factory/MethodFactory.java      (explicit wait helpers)\n' +
              '├── pages/BasePage.java\n' +
              '└── applications/decathlon/\n' +
              '    ├── elements/DecathlonSearchElements.java\n' +
              '    └── pages/Decathlon{Home,Search,Product}Page.java\n\n' +
              'src/test/java/com/sksharma/automation/\n' +
              '├── tests/decathlon/DecathlonSearchTest.java\n' +
              '├── dataproviders/DecathlonSearchData.java\n' +
              '├── listeners/ExtentReportListener.java\n' +
              '└── resources/testng.xml'
          }
        ],
        ci: [
          {
            heading: 'GitHub Actions (selenium-tests.yml)',
            list: [
              'Runs on ubuntu-latest with Temurin JDK 21 and headless Chrome',
              'Uploads Surefire output, ExtentReports HTML, and failure screenshots as CI artifacts',
              'Auto-publishes the latest ExtentReport HTML to GitHub Pages'
            ]
          },
          {
            heading: 'Local Execution',
            code: 'mvn test\nmvn test -Dheadless=true\nmvn test -Dgroups=search -Dheadless=true'
          }
        ]
      }
    },
    linux: {
      kicker: 'Systems & Shell Tooling · Bash',
      title: 'Linux System Utilities',
      primaryLabel: 'Open Repository ↗',
      primaryUrl: 'https://github.com/sksharma903231/linux-system-utilities',
      secondaryLabel: 'View CI Workflow ↗',
      secondaryUrl: 'https://github.com/sksharma903231/linux-system-utilities/actions/workflows/ci.yml',
      tabLabels: {
        scope: 'Scope & Utilities',
        architecture: 'Scripts & Tests',
        ci: 'CI & Commands'
      },
      tabs: {
        scope: [
          {
            heading: 'Operational Bash Utilities',
            text: 'Lightweight GNU/Linux scripts built for repeatable health checks, log triage, and test command capture.',
            list: [
              'system-info.sh: reports OS, kernel, CPU, memory & disk; returns exit code 1 if free memory < 10% or disk >= 80%',
              'log-analyser.sh: counts INFO/WARN/ERROR entries and prints error lines from structured logs',
              'test-runner.sh: executes a target command, saves stdout/stderr to a timestamped report, and propagates exit codes',
              'process-check.sh: exact-match process monitoring via pgrep -x'
            ]
          }
        ],
        architecture: [
          {
            heading: 'Repository Structure',
            code:
              'linux-system-utilities/\n' +
              '├── scripts/\n' +
              '│   ├── system-info.sh\n' +
              '│   ├── log-analyser.sh\n' +
              '│   ├── test-runner.sh\n' +
              '│   └── process-check.sh\n' +
              '├── tests/test-utilities.sh\n' +
              '├── samples/application.log\n' +
              '└── .github/workflows/ci.yml'
          }
        ],
        ci: [
          {
            heading: 'GitHub Actions (ci.yml)',
            list: [
              'Installs ShellCheck on ubuntu-latest',
              'Runs bash -n syntax validation across scripts/*.sh and tests/*.sh',
              'Lints every script with ShellCheck',
              'Executes automated behavior & exit-code tests via ./tests/test-utilities.sh'
            ]
          },
          {
            heading: 'Local Verification',
            code: './tests/test-utilities.sh\nshellcheck scripts/*.sh tests/*.sh'
          }
        ]
      }
    },
    accenture: {
      kicker: 'Experience · Oct 2024 – Present',
      title: 'Accenture — Packaged App Development Associate',
      primaryLabel: 'Resume (PDF) ↗',
      primaryUrl: 'assets/Sumit_Kumar_Sharma_Resume.pdf',
      secondaryLabel: 'LinkedIn Profile ↗',
      secondaryUrl: 'https://www.linkedin.com/in/sumit-sharma-937047272/',
      tabLabels: {
        scope: 'Daily Workflow',
        architecture: 'Tooling & Stack',
        ci: 'Deliverables'
      },
      tabs: {
        scope: [
          {
            heading: 'Salesforce Manage My Sales (MMS) — Opportunity Module',
            text: 'Progressed from manual, functional, and regression QA into maintaining and extending the team’s Java + Selenium WebDriver automation suite.',
            list: [
              'Update existing test methods, page-level files, execution flows, and resilient relative XPath locators for Salesforce UI changes and dynamic DOM states',
              'Debug failing scripts locally in Eclipse, commit changes via Git, and trigger Azure DevOps Pipelines for scheduled and regression runs',
              'Inspect pipeline logs to isolate locator/synchronization issues from application bugs, resolve script defects, and verify stability on reruns'
            ]
          },
          {
            heading: 'Enterprise GenAI QA (Word & PowerPoint Integration)',
            text: 'Tested a Generative AI integration inside Microsoft Word and PowerPoint where output behavior is non-deterministic:',
            list: [
              'Designed requirement-based prompt test matrices covering positive, formatting, edge-case, and ambiguous inputs',
              'Validated generated content accuracy, layout consistency, and guardrails against expected criteria',
              'Logged reproducible Jira defects with prompt inputs, expected behavior, and output screenshots/evidence'
            ]
          }
        ],
        architecture: [
          {
            heading: 'Day-to-Day Engineering Stack',
            list: [
              'Automation: Java, Selenium WebDriver, TestNG, dynamic XPath',
              'IDE & VCS: Eclipse, Git, Azure Repos',
              'CI/CD & Test Management: Azure DevOps Pipelines, Azure Test Plans, Jira',
              'Process: Agile/Scrum sprint QA, smoke, sanity, functional & regression testing'
            ]
          }
        ],
        ci: [
          {
            heading: 'How Releases Are Verified',
            list: [
              'Local script & locator validation in Eclipse prior to Git push',
              'Scheduled & on-demand regression execution in Azure DevOps Pipelines',
              'Structured test suite maintenance in Azure Test Plans and sprint defect tracking in Jira'
            ]
          }
        ]
      }
    }
  };

  /* Drawer Controls */
  var drawer = document.getElementById('case-drawer');
  var backdrop = document.getElementById('drawer-backdrop');
  var drawerClose = document.getElementById('drawer-close');
  var drawerKicker = document.getElementById('drawer-kicker');
  var drawerTitle = document.getElementById('drawer-title');
  var drawerBody = document.getElementById('drawer-body');
  var drawerPrimary = document.getElementById('drawer-primary-link');
  var drawerReport = document.getElementById('drawer-report-link');
  var drawerSecondary = document.getElementById('drawer-secondary-link');
  var drawerTabs = document.querySelectorAll('.drawer-tab');

  var currentKey = null;
  var currentTab = 'scope';
  var lastFocused = null;

  function renderTabContent() {
    if (!currentKey || !DRAWER_DATA[currentKey]) return;
    var item = DRAWER_DATA[currentKey];
    var blocks = item.tabs[currentTab] || [];

    drawerTabs.forEach(function (tabBtn) {
      var tabId = tabBtn.getAttribute('data-tab');
      if (item.tabLabels && item.tabLabels[tabId]) {
        tabBtn.textContent = item.tabLabels[tabId];
      }
      var active = tabId === currentTab;
      tabBtn.classList.toggle('is-active', active);
      tabBtn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    drawerBody.innerHTML = '';
    blocks.forEach(function (block) {
      var section = document.createElement('div');
      section.className = 'drawer-section';

      if (block.heading) {
        var h3 = document.createElement('h3');
        h3.textContent = block.heading;
        section.appendChild(h3);
      }

      if (block.text) {
        var p = document.createElement('p');
        p.textContent = block.text;
        section.appendChild(p);
      }

      if (block.list && block.list.length) {
        var ul = document.createElement('ul');
        ul.className = 'drawer-list';
        block.list.forEach(function (entry) {
          var li = document.createElement('li');
          li.textContent = entry;
          ul.appendChild(li);
        });
        section.appendChild(ul);
      }

      if (block.code) {
        var pre = document.createElement('pre');
        pre.className = 'drawer-code';
        var code = document.createElement('code');
        code.textContent = block.code;
        pre.appendChild(code);
        section.appendChild(pre);
      }

      drawerBody.appendChild(section);
    });
  }

  function openDrawer(key) {
    var item = DRAWER_DATA[key];
    if (!item || !drawer) return;

    lastFocused = document.activeElement;
    currentKey = key;
    currentTab = 'scope';

    drawerKicker.textContent = item.kicker;
    drawerTitle.textContent = item.title;
    drawerPrimary.textContent = item.primaryLabel;
    drawerPrimary.href = item.primaryUrl;
    if (drawerReport) {
      if (item.reportUrl) {
        drawerReport.textContent = item.reportLabel || 'Live Report ↗';
        drawerReport.href = item.reportUrl;
        drawerReport.hidden = false;
      } else {
        drawerReport.hidden = true;
      }
    }
    drawerSecondary.textContent = item.secondaryLabel;
    drawerSecondary.href = item.secondaryUrl;

    renderTabContent();

    drawer.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('drawer-open');
    drawerClose.focus();
  }

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove('drawer-open');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  document.querySelectorAll('[data-open-drawer]').forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      if (e.target.closest('[data-stop-drawer]')) return;
      openDrawer(trigger.getAttribute('data-open-drawer'));
    });

    if (trigger.getAttribute('role') === 'button') {
      trigger.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDrawer(trigger.getAttribute('data-open-drawer'));
        }
      });
    }
  });

  drawerTabs.forEach(function (tabBtn) {
    tabBtn.addEventListener('click', function () {
      currentTab = tabBtn.getAttribute('data-tab');
      renderTabContent();
    });
  });

  if (drawerClose) {
    drawerClose.addEventListener('click', closeDrawer);
  }
  if (backdrop) {
    backdrop.addEventListener('click', closeDrawer);
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDrawer();
    }
  });
})();
