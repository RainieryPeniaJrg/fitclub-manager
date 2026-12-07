import { test, expect } from '@playwright/test';

async function register(page, name = 'Ana Pérez', id = 'SOC-004') {
  await page.goto('/#/socios/nuevo');
  await page.getByLabel('Nombre completo').fill(name);
  await page.getByLabel('Identificador').fill(id);
  await page.getByRole('button', { name: 'Registrar socio' }).click();
}

async function associate(page, start = '2026-12-01', end = '2026-12-31') {
  await page.getByRole('button', { name: 'Asociar membresía' }).click();
  await page.getByLabel('Fecha de inicio').fill(start);
  await page.getByLabel('Fecha de vencimiento').fill(end);
  await page.getByRole('button', { name: 'Guardar fechas' }).click();
}

async function consult(page, date = '2026-12-15', id = 'SOC-004') {
  await page.getByRole('button', { name: 'Consultar estado' }).click();
  await expect(page.getByLabel('Identificador')).toHaveValue('SOC-004');
  await page.getByLabel('Identificador').fill(id);
  await page.getByLabel('Fecha de demostración').fill(date);
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
}

test('PR-01.a registra a Ana y permite continuar', async ({ page }) => {
  await register(page);
  await expect(page.getByRole('heading', { name: 'Socio registrado' })).toBeVisible();
  await expect(page.locator('#registration-result')).toContainText('Ana Pérez');
  await expect(page.locator('#registration-result')).toContainText('SOC-004');
  await expect(page.getByRole('button', { name: 'Asociar membresía' })).toBeVisible();
  await page.screenshot({ path: 'output/playwright/01-registro-desktop.png', fullPage: true });
});

test('PR-01.b conserva nombre y no confirma si falta ID', async ({ page }) => {
  await register(page, 'Ana Pérez', '');
  await expect(page.getByText('Identificador obligatorio', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Nombre completo')).toHaveValue('Ana Pérez');
  await expect(page.locator('#registration-result')).toHaveCount(0);
  await expect(page.getByLabel('Identificador')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Identificador')).toBeFocused();
});

test('PR-01.c rechaza ID duplicado sin mutar fixture', async ({ page }) => {
  await register(page, 'Otra Persona', 'soc-001');
  await expect(page.getByText('El identificador ya existe en esta demostración')).toBeVisible();
  await expect(page.locator('#registration-result')).toHaveCount(0);
  await page.getByRole('link', { name: /3 Consultar estado/ }).click();
  await expect(page.getByRole('heading', { name: 'Consultar estado' })).toBeVisible();
  await page.getByLabel('Identificador').fill('SOC-001');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.locator('#member-result')).toContainText('Persona Demo');
});

test('PR-02.a confirma fechas legibles y permite continuar', async ({ page }) => {
  await register(page);
  await associate(page);
  await expect(page.getByRole('heading', { name: 'Membresía asociada' })).toBeVisible();
  await expect(page.locator('#membership-result')).toContainText('01/12/2026');
  await expect(page.locator('#membership-result')).toContainText('31/12/2026');
  await expect(page.getByRole('button', { name: 'Consultar estado' })).toBeVisible();
  await page.screenshot({ path: 'output/playwright/02-membresia-desktop.png', fullPage: true });
});

test('PR-02.b rechaza rango invertido y conserva entradas', async ({ page }) => {
  await register(page);
  await associate(page, '2026-12-31', '2026-12-01');
  await expect(page.getByText('La fecha de vencimiento no puede ser anterior a la fecha de inicio')).toBeVisible();
  await expect(page.getByLabel('Fecha de inicio')).toHaveValue('2026-12-31');
  await expect(page.getByLabel('Fecha de vencimiento')).toHaveValue('2026-12-01');
  await expect(page.locator('#membership-result')).toHaveCount(0);
});

for (const [code, date, status] of [
  ['PR-03.a', '2026-12-15', 'Vigente'],
  ['PR-03.b', '2026-11-30', 'Pendiente'],
  ['PR-03.c', '2027-01-01', 'Vencida'],
  ['PR-03.e inicio', '2026-12-01', 'Vigente'],
  ['PR-03.e vencimiento', '2026-12-31', 'Vigente'],
]) {
  test(`${code} consulta ${status} con fecha ${date}`, async ({ page }) => {
    await register(page);
    await associate(page);
    await consult(page, date);
    await expect(page.locator('#member-result')).toContainText('Ana Pérez');
    await expect(page.locator('#member-result')).toContainText('SOC-004');
    await expect(page.locator('#member-result')).toContainText('01/12/2026');
    await expect(page.locator('#member-result')).toContainText('31/12/2026');
    await expect(page.locator('#member-result').getByText(status, { exact: true })).toBeVisible();
    if (code === 'PR-03.a') await page.screenshot({ path: 'output/playwright/03-consulta-desktop.png', fullPage: true });
  });
}

test('PR-03.d oculta ficha anterior al buscar ID inexistente', async ({ page }) => {
  await register(page);
  await associate(page);
  await consult(page);
  await expect(page.locator('#member-result')).toBeVisible();
  await page.getByLabel('Identificador').fill('SOC-999');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.getByText('No se encontró un socio con ese identificador')).toBeVisible();
  await expect(page.locator('#member-result')).toHaveCount(0);
});

test('PR-04.a asocia error al ID y permite corregir sin perder nombre', async ({ page }) => {
  await register(page, 'Ana Pérez', '');
  const id = page.getByLabel('Identificador');
  await expect(id).toHaveAttribute('aria-describedby', /(^|\s)id-error(\s|$)/);
  await expect(page.locator('#id-error')).toHaveText('Identificador obligatorio');
  await id.fill('SOC-004');
  await page.getByRole('button', { name: 'Registrar socio' }).click();
  await expect(page.locator('#registration-result')).toContainText('Ana Pérez');
  await expect(page.locator('#registration-result')).toContainText('SOC-004');
});

test('rutas directas, historial, recarga y reinicio confirmado', async ({ page }) => {
  await page.goto('/#/membresias/asociar');
  await expect(page.getByRole('heading', { name: 'Asociar fechas' })).toBeVisible();
  await expect(page.getByLabel('Socio')).toContainText('Persona Demo');
  await page.goto('/#/socios/consultar');
  await expect(page.getByRole('heading', { name: 'Consultar estado' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { name: 'Asociar fechas' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { name: 'Consultar estado' })).toBeVisible();
  await register(page);
  await page.reload();
  await page.getByRole('link', { name: /2 Asociar fechas/ }).click();
  await expect(page.getByLabel('Socio')).not.toContainText('SOC-004');
  await page.getByRole('button', { name: 'Reiniciar demostración' }).click();
  await expect(page.getByRole('dialog', { name: '¿Reiniciar la demostración?' })).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar reinicio' }).click();
  await expect(page.getByRole('heading', { name: 'Registrar socio' })).toBeVisible();
  await expect(page).toHaveURL(/#\/socios\/nuevo$/);
});

test('consulta invalida oculta ficha y socio sin membresía se explica', async ({ page }) => {
  await register(page);
  await page.getByRole('link', { name: /3 Consultar estado/ }).click();
  await expect(page.getByRole('heading', { name: 'Consultar estado' })).toBeVisible();
  await page.getByLabel('Identificador').fill('SOC-004');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.locator('#member-result')).toContainText('Sin membresía asignada');
  await page.getByLabel('Fecha de demostración').fill('');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.getByText('Fecha de demostración obligatoria')).toBeVisible();
  await expect(page.locator('#member-result')).toHaveCount(0);
});

test('un solo landmark principal y banner fuera de él', async ({ page }) => {
  await page.goto('/#/socios/nuevo');
  await expect(page.getByRole('heading', { name: 'Registrar socio' })).toBeVisible();
  expect(await page.locator('main').count()).toBe(1);
  await expect(page.getByRole('banner')).toContainText('FitClub');
  await expect(page.getByRole('contentinfo')).toContainText('Demostración local');
});

test('limpiar borra formulario pero conserva el socio registrado', async ({ page }) => {
  await register(page);
  await page.getByRole('button', { name: 'Limpiar' }).click();
  await expect(page.getByLabel('Nombre completo')).toHaveValue('');
  await expect(page.getByLabel('Identificador')).toHaveValue('');
  await expect(page.locator('#registration-result')).toHaveCount(0);
  await page.getByRole('link', { name: /2 Asociar fechas/ }).click();
  await expect(page.getByLabel('Socio')).toContainText('SOC-004');
});

test('cancelar reinicio conserva datos; confirmar borra socio y fecha', async ({ page }) => {
  await register(page);
  await page.getByRole('link', { name: /3 Consultar estado/ }).click();
  await expect(page.getByRole('heading', { name: 'Consultar estado' })).toBeVisible();
  await page.getByLabel('Fecha de demostración').fill('2027-01-01');
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await page.getByRole('button', { name: 'Reiniciar demostración' }).click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByLabel('Fecha de demostración')).toHaveValue('2027-01-01');
  await page.getByRole('button', { name: 'Reiniciar demostración' }).click();
  await page.getByRole('button', { name: 'Confirmar reinicio' }).click();
  await expect(page.getByRole('heading', { name: 'Registrar socio' })).toBeVisible();
  await page.getByRole('link', { name: /2 Asociar fechas/ }).click();
  await expect(page.getByLabel('Socio')).not.toContainText('SOC-004');
  await page.getByRole('link', { name: /3 Consultar estado/ }).click();
  await expect(page.getByLabel('Fecha de demostración')).toHaveValue('2026-12-15');
});

test('navegación anuncia título de vista y lleva foco al encabezado', async ({ page }) => {
  await page.goto('/#/socios/nuevo');
  await page.getByRole('link', { name: /2 Asociar fechas/ }).click();
  await expect(page.getByRole('heading', { name: 'Asociar fechas', level: 1 })).toBeFocused();
  await expect(page).toHaveTitle('Asociar fechas · FitClub Manager');
  await page.getByRole('link', { name: /3 Consultar estado/ }).click();
  await expect(page.getByRole('heading', { name: 'Consultar estado', level: 1 })).toBeFocused();
});

test('el alta confirmada evita un segundo envío accidental', async ({ page }) => {
  await register(page);
  await expect(page.getByRole('button', { name: 'Registrar socio' })).toBeDisabled();
  await expect(page.getByRole('heading', { name: 'Socio registrado' })).toBeVisible();
});

test('bordes, foco y ejemplos de campos mantienen contraste visible', async ({ page }) => {
  await page.goto('/#/socios/nuevo');
  const input = page.getByLabel('Nombre completo');
  await input.focus();
  const colors = await input.evaluate((element) => ({
    border: getComputedStyle(element).borderTopColor,
    outline: getComputedStyle(element).outlineColor,
    outlineStyle: getComputedStyle(element).outlineStyle,
    placeholder: getComputedStyle(element, '::placeholder').color,
  }));
  const ratio = (rgb) => {
    const channels = rgb.match(/\d+/g).slice(0, 3).map((value) => {
      const s = Number(value) / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    return 1.05 / (luminance + 0.05);
  };
  expect(ratio(colors.border)).toBeGreaterThanOrEqual(3);
  expect(colors.outlineStyle).toBe('solid');
  expect(ratio(colors.outline)).toBeGreaterThanOrEqual(3);
  expect(ratio(colors.placeholder)).toBeGreaterThanOrEqual(4.5);
});

test('campos obligatorios de P2/P3 y navegación secundaria', async ({ page }) => {
  await page.goto('/#/membresias/asociar');
  await expect(page.getByRole('heading', { name: 'Asociar fechas' })).toBeVisible();
  await page.getByRole('button', { name: 'Guardar fechas' }).click();
  await expect(page.locator('#member-error')).toHaveText('Selecciona un socio');
  await expect(page.getByLabel('Socio')).toBeFocused();
  await page.getByLabel('Socio').selectOption('SOC-001');
  await page.getByRole('button', { name: 'Guardar fechas' }).click();
  await expect(page.getByText('Fecha de inicio obligatoria')).toBeVisible();
  await page.getByLabel('Fecha de inicio').fill('2026-12-01');
  await page.getByRole('button', { name: 'Guardar fechas' }).click();
  await expect(page.getByText('Fecha de vencimiento obligatoria')).toBeVisible();
  await page.getByRole('link', { name: /3 Consultar estado/ }).click();
  await expect(page.getByRole('heading', { name: 'Consultar estado' })).toBeVisible();
  await page.getByRole('button', { name: 'Consultar', exact: true }).click();
  await expect(page.getByText('Identificador obligatorio')).toBeVisible();
  await page.getByRole('button', { name: 'Registrar otro socio' }).click();
  await expect(page.getByRole('heading', { name: 'Registrar socio' })).toBeVisible();
  await page.getByRole('link', { name: /3 Consultar estado/ }).click();
  await expect(page.getByRole('heading', { name: 'Consultar estado' })).toBeVisible();
  await page.getByRole('button', { name: 'Asociar fechas' }).click();
  await expect(page.getByRole('heading', { name: 'Asociar fechas' })).toBeVisible();
});

test('las tres pantallas caben en móvil sin desplazamiento horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, heading] of [['socios/nuevo', 'Registrar socio'], ['membresias/asociar', 'Asociar fechas'], ['socios/consultar', 'Consultar estado']]) {
    await page.goto(`/#/${route}`);
    await expect(page.getByRole('heading', { name: heading, level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  }
});

test('reinicio visible sin desplazarse a 1280×720', async ({ page }) => {
  await page.goto('/#/socios/nuevo');
  await expect(page.getByRole('heading', { name: 'Registrar socio' })).toBeVisible();
  const reset = page.getByRole('button', { name: 'Reiniciar demostración' });
  const box = await reset.boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(720);
});

test('móvil, teclado, texto seguro y sin excepciones ni peticiones externas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('request', (request) => {
    if (new URL(request.url()).origin !== 'http://127.0.0.1:4173') failures.push(request.url());
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Registrar socio' })).toBeVisible();
  await expect(page.getByLabel('Nombre completo')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toBeVisible();
  await register(page, '<img src=x onerror=alert(1)>', 'SOC-004');
  await expect(page.locator('#registration-result')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#registration-result img')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: 'output/playwright/04-registro-movil.png', fullPage: true });
  expect(failures).toEqual([]);
});
