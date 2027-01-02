import { expect, test, type Page } from '@playwright/test';

const CHRISTMAS_LEAK_TERMS = [
  'christmas eve',
  'santa claus',
  'north pole',
  'reindeer',
  'mistletoe',
  'sleigh bells',
  'eggnog',
  'dec 24',
  'candy cane',
  'tinsel town',
];

function attachErrorCollectors(page: Page): {
  consoleErrors: string[];
  pageErrors: string[];
} {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  return { consoleErrors, pageErrors };
}

test.describe('Tinsel & Tropes Studio E2E', () => {
  test('initial load has zero console/page errors and renders flagship dossier', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = attachErrorCollectors(page);

    await page.goto('/');
    await expect(page.locator('.poster-title')).toBeVisible();
    await expect(page.locator('.poster-logline')).not.toBeEmpty();

    const season = await page.evaluate(
      () => document.documentElement.dataset.season
    );
    expect(season).toBe('christmas');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('pitch generation and spin reroll update treatment cleanly', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = attachErrorCollectors(page);

    await page.goto('/');
    const initialSeed = await page.locator('.studio-footer code').first().textContent();

    await page.locator('.mixer-rail .btn-greenlight').click();
    await expect(page.locator('.studio-footer code').first()).not.toHaveText(
      initialSeed ?? ''
    );

    const secondSeed = await page.locator('.studio-footer code').first().textContent();
    await page.locator('.mixer-rail .btn-spin').click();
    await expect(page.locator('.studio-footer code').first()).not.toHaveText(
      secondSeed ?? ''
    );

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('season switcher toggles christmas <-> spring-wedding with zero Christmas leaks', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = attachErrorCollectors(page);

    await page.goto('/');
    await expect(page.locator('.snowfall-toggle')).toContainText('Snow');

    // Switch to Spring
    await page.getByRole('button', { name: 'Spring', exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.season)
      )
      .toBe('spring-wedding');

    // Ambient toggle & Spring UI labels
    await expect(page.locator('.snowfall-toggle')).toContainText('Petals');
    await expect(page.locator('.poster-ribbon')).not.toContainText('DEC 24');
    await expect(page.locator('.studio-footer')).toContainText('Aisle & Alibi');

    // Expand Full View to inspect all dossier chapters for Christmas vocabulary leaks
    await page.locator('.dossier-fullview-btn').click();
    const dossierText = (
      (await page.locator('.pitch-dossier').textContent()) ?? ''
    ).toLowerCase();

    for (const term of CHRISTMAS_LEAK_TERMS) {
      expect(
        dossierText,
        `Spring dossier leaked Christmas term "${term}"`
      ).not.toContain(term);
    }

    // Switch back to Christmas
    await page.getByRole('button', { name: 'Christmas', exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.season)
      )
      .toBe('christmas');
    await expect(page.locator('.snowfall-toggle')).toContainText('Snow');

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('lock & reroll preserves locked movie title and locked protagonist', async ({
    page,
  }) => {
    await page.goto('/');

    const lockedTitle = (await page.locator('.poster-title').textContent())?.trim();
    expect(lockedTitle).toBeTruthy();

    const titleLockBtn = page.getByRole('button', { name: 'Lock movie title' });
    await titleLockBtn.click();
    await expect(titleLockBtn).toHaveAttribute('aria-pressed', 'true');

    // Also lock protagonist on The Cast tab
    await page.getByRole('tab', { name: 'The Cast' }).click();
    const firstCastCard = page.locator('.character-card').first();
    const lockedProtagonistName = (
      await firstCastCard.locator('.character-name').textContent()
    )?.trim();
    expect(lockedProtagonistName).toBeTruthy();

    const protagLockBtn = firstCastCard.locator('button[aria-pressed]');
    await protagLockBtn.click();
    await expect(protagLockBtn).toHaveAttribute('aria-pressed', 'true');

    const beforeSeed = await page.locator('.studio-footer code').first().textContent();
    await page.locator('.mixer-rail .btn-greenlight').click();
    await expect(page.locator('.studio-footer code').first()).not.toHaveText(
      beforeSeed ?? ''
    );

    await expect(page.locator('.poster-title')).toHaveText(lockedTitle ?? '');
    await expect(
      page.locator('.character-card').first().locator('.character-name')
    ).toHaveText(lockedProtagonistName ?? '');
  });

  test('family cast mode injects custom names and displays FAMILY CAST pills', async ({
    page,
  }) => {
    await page.goto('/');

    await page
      .locator('.mixer-rail')
      .getByRole('button', { name: /Cast Your Family/i })
      .click();

    await page
      .locator('.mixer-rail input[placeholder="e.g. Aunt Sarah"]')
      .fill('Aunt Clara');
    await page
      .locator('.mixer-rail input[placeholder="e.g. Uncle Dave"]')
      .fill('Uncle Leo');

    const beforeSeed = await page.locator('.studio-footer code').first().textContent();
    await page.locator('.mixer-rail .btn-greenlight').click();
    await expect(page.locator('.studio-footer code').first()).not.toHaveText(
      beforeSeed ?? ''
    );

    await page.getByRole('tab', { name: 'The Cast' }).click();
    await expect(page.locator('.cast-grid')).toContainText('Aunt Clara');
    await expect(page.locator('.cast-grid')).toContainText('Uncle Leo');
    await expect(page.locator('.family-cast-pill')).toHaveCount(2);
    await expect(page.locator('.family-cast-pill').first()).toHaveText(
      'FAMILY CAST'
    );
  });

  test('couch mode: slides, 30s pitch timer, voting & leaderboard, Escape close', async ({
    page,
  }) => {
    await page.goto('/');

    // Clear any prior leaderboard entries
    await page.evaluate(() => window.localStorage.clear());

    await page.locator('.poster-btn--gold').click();
    const dialog = page.locator('dialog.couch-mode-dialog');
    await expect(dialog).toHaveAttribute('open', '');
    await expect(dialog.locator('.couch-slide-counter')).toHaveText('01 / 09');

    // Navigate forward via Next button and keyboard
    await dialog.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(dialog.locator('.couch-slide-counter')).toHaveText('02 / 09');

    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('.couch-slide-counter')).toHaveText('03 / 09');

    // Test 30-second Pitch Timer (Start -> tick -> Pause -> Reset)
    const timerBtn = dialog.locator('.couch-timer-btn');
    await expect(timerBtn).toContainText('30s Pitch');
    await timerBtn.click();

    const timerDock = dialog.locator('.couch-timer-dock');
    await expect(timerDock).toBeVisible();
    await expect(timerDock).toContainText('GREENLIGHT OR PASS PITCH TIMER');

    // Wait for timer to tick down at least 1 second
    await expect(timerDock.locator('.couch-timer-dock-clock')).not.toHaveText(
      '0:30',
      { timeout: 3000 }
    );

    // Pause timer
    await timerDock.getByRole('button', { name: 'Pause' }).click();
    await expect(timerDock).toContainText('PITCH TIMER PAUSED');

    // Reset timer
    await timerDock.getByRole('button', { name: 'Reset' }).click();
    await expect(timerDock).toBeHidden();
    await expect(timerBtn).toContainText('30s Pitch');

    // Jump to Slide 9 (Exec Notes & Greenlight Vote)
    await page.keyboard.press('9');
    await expect(dialog.locator('.couch-slide-counter')).toHaveText('09 / 09');

    // Record Greenlight & Pass votes
    const greenlightBtn = dialog.locator('.couch-vote-btn--greenlight');
    const passBtn = dialog.locator('.couch-vote-btn--cocoa');
    await greenlightBtn.click();
    await expect(greenlightBtn.locator('.couch-vote-tally')).toHaveText('1');

    await passBtn.click();
    await expect(passBtn.locator('.couch-vote-tally')).toHaveText('1');

    // Open Game Night Leaderboard Standings
    const standingsToggle = dialog.locator('.couch-standings-toggle');
    await expect(standingsToggle).toContainText('Standings (1)');
    await standingsToggle.click();

    const leaderboardPanel = dialog.locator('.couch-leaderboard-panel');
    await expect(leaderboardPanel).toBeVisible();
    await expect(leaderboardPanel.locator('.couch-leaderboard-row')).toHaveCount(
      1
    );
    await expect(
      leaderboardPanel.locator('.couch-score-chip--greenlight')
    ).toContainText('1');
    await expect(
      leaderboardPanel.locator('.couch-score-chip--pass')
    ).toContainText('1');

    // Escape closes Couch Mode cleanly
    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');
  });

  test('table read modal opens, displays dialogue lines, and closes on Escape & backdrop', async ({
    page,
  }) => {
    await page.goto('/');

    await page
      .locator('.poster-actions')
      .getByRole('button', { name: /Table Read/i })
      .click();

    const dialog = page.locator('dialog.table-read-dialog');
    await expect(dialog).toHaveAttribute('open', '');

    const lines = dialog.locator('.tr-line');
    expect(await lines.count()).toBeGreaterThanOrEqual(4);

    // Click second line to spotlight it
    await lines.nth(1).click();
    await expect(lines.nth(1)).toHaveAttribute('aria-current', 'step');

    // Close via Escape
    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');

    // Reopen and close via backdrop click (outside dialog box)
    await page
      .locator('.poster-actions')
      .getByRole('button', { name: /Table Read/i })
      .click();
    await expect(dialog).toHaveAttribute('open', '');

    await page.mouse.click(8, 8);
    await expect(dialog).not.toHaveAttribute('open', '');
  });

  test('interactive 3x3 trope bingo toggles tiles, celebrates BINGO, and resets', async ({
    page,
  }) => {
    await page.goto('/');

    await page.locator('.extras-trigger-btn').click();
    const dialog = page.locator('dialog.extras-dialog');
    await expect(dialog).toHaveAttribute('open', '');

    await dialog.locator('#extras-tab-bingo').click();
    const tiles = dialog.locator('.bingo-tile');
    await expect(tiles).toHaveCount(9);

    // Center free space (index 4) is pre-checked
    await expect(tiles.nth(4)).toHaveAttribute('aria-pressed', 'true');
    await expect(tiles.nth(0)).toHaveAttribute('aria-pressed', 'false');

    // Toggle top row (0, 1, 2) to trigger BINGO
    await tiles.nth(0).click();
    await expect(tiles.nth(0)).toHaveAttribute('aria-pressed', 'true');

    await tiles.nth(1).click();
    await tiles.nth(2).click();
    await expect(dialog.locator('.bingo-banner')).toContainText(
      'BINGO! GREENLIT FOR A SEQUEL!'
    );

    // Reset card
    await dialog.locator('.bingo-reset-btn').click();
    await expect(tiles.nth(0)).toHaveAttribute('aria-pressed', 'false');
    await expect(dialog.locator('.bingo-banner')).toBeHidden();

    await page.keyboard.press('Escape');
    await expect(dialog).not.toHaveAttribute('open', '');
  });

  test('saved vault saves active Spring pitch with season badge and restores it cleanly', async ({
    page,
  }) => {
    await page.goto('/');

    // Switch to Spring so we verify season badge & season restore
    await page.getByRole('button', { name: 'Spring', exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.season)
      )
      .toBe('spring-wedding');

    const savedTitle = (await page.locator('.poster-title').textContent())?.trim();
    expect(savedTitle).toBeTruthy();

    // Save active pitch
    await page
      .locator('.poster-actions')
      .getByRole('button', { name: /Save Pitch/i })
      .click();
    await expect(
      page.locator('.poster-actions').getByRole('button', { name: /Saved/i })
    ).toBeVisible();
    await expect(page.locator('.vault-count-badge')).toHaveText('1');

    // Switch back to Christmas so we can verify Vault restores both pitch and Spring season
    await page.getByRole('button', { name: 'Christmas', exact: true }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.season)
      )
      .toBe('christmas');

    // Open Saved Vault
    await page.locator('.vault-trigger-btn').click();
    const vaultDialog = page.locator('dialog.vault-dialog');
    await expect(vaultDialog).toHaveAttribute('open', '');

    const vaultItem = vaultDialog.locator('.vault-item').first();
    await expect(vaultItem.locator('.vault-item-title')).toHaveText(
      savedTitle ?? ''
    );
    await expect(vaultItem.locator('.vault-season-badge')).toHaveText('Spring');

    // Restore from Vault
    await vaultItem.getByRole('button', { name: 'Load' }).click();
    await expect(vaultDialog).not.toHaveAttribute('open', '');
    await expect(page.locator('.poster-title')).toHaveText(savedTitle ?? '');
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.season)
      )
      .toBe('spring-wedding');
  });

  test('share URL round-trip restores spring-wedding + custom levers & /api/og returns 200 PNG', async ({
    page,
  }) => {
    const { consoleErrors, pageErrors } = attachErrorCollectors(page);

    const sharePath =
      '/?season=spring-wedding&seed=QA-SPRING-99&s=3&f=4&m=2&fp=Aunt+Maya&fl=Uncle+Sam';
    await page.goto(sharePath);

    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.season)
      )
      .toBe('spring-wedding');
    await expect(page.locator('.studio-footer code').first()).toHaveText(
      'QA-SPRING-99'
    );
    await expect(page.locator('.poster-meta-strip')).toContainText(
      'Unhinged Parody'
    );

    await page.getByRole('tab', { name: 'The Cast' }).click();
    await expect(page.locator('.cast-grid')).toContainText('Aunt Maya');
    await expect(page.locator('.cast-grid')).toContainText('Uncle Sam');

    // Open Share modal and verify it opens and closes via backdrop click
    await page
      .locator('.poster-actions')
      .getByRole('button', { name: /^Share$/i })
      .click();
    const shareDialog = page.locator('dialog.share-dialog');
    await expect(shareDialog).toHaveAttribute('open', '');
    await expect(shareDialog.locator('.share-preview-box')).not.toBeEmpty();
    await page.mouse.click(8, 8);
    await expect(shareDialog).not.toHaveAttribute('open', '');

    // Verify /api/og returns 200 image/png
    const ogRes = await page.request.get(
      '/api/og?title=Peonies+in+Peril&tagline=Love+blooms+on+schedule.&season=spring-wedding&town=Briarwood'
    );
    expect(ogRes.status()).toBe(200);
    expect(ogRes.headers()['content-type']).toContain('image/png');
    const body = await ogRes.body();
    expect(body.byteLength).toBeGreaterThan(1000);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test.describe('Responsive & Layout Geometry Assertions', () => {
    for (const vp of [
      { name: 'Desktop 1440x900', width: 1440, height: 900 },
      { name: 'iPadOS Landscape 1024x768', width: 1024, height: 768 },
      { name: 'iPadOS Landscape 1180x820', width: 1180, height: 820 },
    ]) {
      test(`${vp.name}: above-the-fold CTA, poster-plate <= 212px, zero overlap, zero overflow`, async ({
        page,
      }) => {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto('/');
        await expect(page.locator('.poster-title')).toBeVisible();

        // Zero horizontal overflow
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          scrollY: window.scrollY,
        }));
        expect(overflow.scrollY).toBe(0);
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

        // Primary Mixer CTA fully inside viewport without scrolling
        const ctaBox = await page
          .locator('.mixer-rail .btn-greenlight')
          .boundingBox();
        expect(ctaBox).not.toBeNull();
        expect(ctaBox!.y).toBeGreaterThanOrEqual(0);
        expect(ctaBox!.y + ctaBox!.height).toBeLessThanOrEqual(vp.height);

        // .poster-plate width <= 212px and zero horizontal overlap into .poster-content
        const plateBox = await page.locator('.poster-plate').boundingBox();
        const contentBox = await page.locator('.poster-content').boundingBox();
        expect(plateBox).not.toBeNull();
        expect(contentBox).not.toBeNull();
        expect(plateBox!.width).toBeLessThanOrEqual(212);
        expect(plateBox!.x + plateBox!.width).toBeLessThanOrEqual(
          contentBox!.x + 1
        );

        console.log(
          `[GEOMETRY ${vp.name}] CTA bottom=${Math.round(ctaBox!.y + ctaBox!.height)}/${vp.height}px | poster-plate=${Math.round(plateBox!.width)}px | gap=${Math.round(contentBox!.x - (plateBox!.x + plateBox!.width))}px | overflow=${overflow.scrollWidth}/${overflow.clientWidth}px`
        );
      });
    }

    test('Mobile 390x844: zero horizontal overflow and mobile Mixer drawer opens/closes cleanly', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/');
      await expect(page.locator('.poster-title')).toBeVisible();

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

      // Open mobile Mixer drawer
      const customizeStrip = page.locator('.mobile-customize-strip');
      await expect(customizeStrip).toBeVisible();
      await customizeStrip.click();

      const drawer = page.locator('dialog.mixer-drawer-dialog');
      await expect(drawer).toHaveAttribute('open', '');
      await expect(drawer.locator('.btn-greenlight')).toBeVisible();

      // Close via Close button
      await drawer.getByRole('button', { name: "Close Writers' Room Mixer" }).click();
      await expect(drawer).not.toHaveAttribute('open', '');

      console.log(
        `[GEOMETRY Mobile 390x844] overflow=${overflow.scrollWidth}/${overflow.clientWidth}px | drawer open/close=OK`
      );
    });
  });

  test('accessibility & reduced motion: native <dialog> attributes, focus management, disabled animations', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    // All native <dialog> elements must omit manual role="dialog" and aria-modal
    const dialogAttrs = await page.evaluate(() =>
      Array.from(document.querySelectorAll('dialog')).map((el) => ({
        className: el.className,
        role: el.getAttribute('role'),
        ariaModal: el.getAttribute('aria-modal'),
        closedby: el.getAttribute('closedby'),
      }))
    );

    expect(dialogAttrs.length).toBeGreaterThanOrEqual(5);
    for (const d of dialogAttrs) {
      expect(d.role, `${d.className} must not set manual role`).toBeNull();
      expect(
        d.ariaModal,
        `${d.className} must not set manual aria-modal`
      ).toBeNull();
      expect(d.closedby, `${d.className} should set closedby="any"`).toBe('any');
    }

    // Focus moves into dialog when opened and returns to trigger on Escape
    const tableReadTrigger = page
      .locator('.poster-actions')
      .getByRole('button', { name: /Table Read/i });
    await tableReadTrigger.focus();
    await tableReadTrigger.click();

    const tableReadDialog = page.locator('dialog.table-read-dialog');
    await expect(tableReadDialog).toHaveAttribute('open', '');
    const focusInsideDialog = await page.evaluate(() => {
      const dialog = document.querySelector('dialog.table-read-dialog');
      return Boolean(dialog && dialog.contains(document.activeElement));
    });
    expect(focusInsideDialog).toBe(true);

    await page.keyboard.press('Escape');
    await expect(tableReadDialog).not.toHaveAttribute('open', '');

    // Reduced motion disables ambient snowfall toggle & animations
    const ambientToggle = page.locator('.snowfall-toggle');
    await expect(ambientToggle).toBeDisabled();
    await expect(ambientToggle).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('.snowfall-overlay')).toHaveCount(0);

    const dossierAnim = await page
      .locator('.pitch-dossier')
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(dossierAnim).toBe('none');
  });
});
