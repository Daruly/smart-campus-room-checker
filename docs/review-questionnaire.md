# Ревью PR #3 — Smart Campus Room Checker

- **Ревьюер:** Tulebayeva Tomiris (GitHub: `ttaermy`)
- **Автор:** Aidaruly Ali (GitHub: `Daruly`)
- **PR:** https://github.com/Daruly/smart-campus-room-checker/pull/3 — ветка `fix/duration-feedback`, последний коммит `23a7417`
- **Сколько времени:** 15–20 минут

## Что нужно от тебя

1. Прочитай разделы 1–4: там контекст и весь изменённый код.
2. Ответь на вопросы из раздела 5 своими словами. «Не уверена» — тоже нормальный ответ.
3. Перенеси минимум 2 ответа на GitHub как комментарии к конкретным строкам и отправь ревью с вердиктом (раздел 6).
4. Пришли Али ссылку на своё ревью. Этот файл с ответами тоже можно прислать.

Это ревью человека. ИИ-ревью уже есть в PR отдельным комментарием, его не копируй: нужны твои наблюдения. Если найдёшь проблему и нажмёшь «Request changes», это тоже правильный результат.

## 1. Проект в двух словах

- Учебная проверка: можно ли забронировать аудиторию на выбранный интервал.
- Данные вымышленные: одна аудитория, «сейчас» = 09:00, одна существующая бронь 10:00–11:00.
- Время хранится как целое число минут от полуночи: 09:00 = 540, 12:00 = 720, 24:00 = 1440.
- Функция `canBook(start, end, now, blocked, existing)` возвращает `{ ok, rule, reason }`:
  - `ok` — можно ли бронировать;
  - `rule` — какое правило сработало;
  - `reason` — текст для пользователя.
- Порядок проверок:
  1. `room_blocked` — аудитория заблокирована;
  2. `invalid_time` — время не целое число;
  3. `out_of_range` — время вне 00:00–24:00;
  4. `order` — начало не раньше конца;
  5. `in_the_past` — начало не позже «сейчас»;
  6. `too_long` — бронь длиннее 120 минут;
  7. `conflict` — пересечение с другой бронью.
- Касание концами не считается пересечением: 11:00–12:00 после брони 10:00–11:00 разрешено.

## 2. Задачи (GitHub Issues)

### Issue #1 — понятное сообщение для брони длиннее 120 минут

Пример: запрос 12:00–14:01 (121 минута). Раньше пользователь видел «Duration is 121 minutes; the maximum is 120 minutes.» Правило работает верно, но сообщение не говорит, что делать.

Ожидаемое поведение: решение то же (Unavailable), а сообщение называет:
1. запрошенную длительность;
2. лимит в 120 минут;
3. действие: на сколько минут сократить бронь **или** что её можно разбить на две брони.

Критерии приёмки:
- **AC-1.1:** для 121 минуты результат `ok: false`, `rule: 'too_long'`, то есть решение не изменилось.
- **AC-1.2:** в тексте есть длительность, лимит 120 минут и действие («shorten by 1 minute»).
- **AC-1.3:** 120 минут по-прежнему Available. 0 минут (начало = конец) по-прежнему даёт сообщение «start must be earlier».
- **AC-1.4:** результаты для пересечения, заблокированной аудитории и соседних интервалов не изменились. Существующие брони не изменяются.
- **AC-1.5:** меняется только это сообщение и код, нужный для него. Вымышленные данные не тронуты.

### Issue #2 — регрессионный тест для 121 минуты

Сейчас никакой тест не проверяет текст сообщения, поэтому его можно незаметно сломать.

Критерии приёмки:
- **AC-2.1:** 0 минут (720–720) → Unavailable, `rule` = `order`.
- **AC-2.2:** 120 минут (720–840) → Available.
- **AC-2.3:** 121 минута (720–841) → Unavailable, `rule` = `too_long`. В тексте есть 121, лимит 120 и «shorten by 1 minute».
- **AC-2.4:** пересечение, заблокированная аудитория и соседние интервалы дают прежний результат. Брони не изменяются.
- **AC-2.5:** тест падает на старом сообщении и проходит после исправления #1.

## 3. Что изменилось (3 файла)

### `prototype/final/src/canBook.js` (+6 −1)

Строки с `-` удалены, с `+` добавлены:

```diff
   // AC2: duration must not exceed 120 minutes (exactly 120 is allowed).
   const duration = end - start
   if (duration > MAX_DURATION) {
+    // Issue #1: say how far over the limit the request is and which end time meets the limit.
+    // The advice covers the duration rule only; overlaps are reported once the length fits (review TEST-2).
+    const excess = duration - MAX_DURATION
+    const latestEnd = start + MAX_DURATION
+    const latestEndText = `${String(Math.floor(latestEnd / 60)).padStart(2, '0')}:${String(latestEnd % 60).padStart(2, '0')}`
     return {
       ok: false,
       rule: 'too_long',
-      reason: `Duration is ${duration} minutes; the maximum is 120 minutes.`,
+      reason: `Duration is ${duration} minutes, which is over the ${MAX_DURATION}-minute limit. To fit the limit, shorten the booking by ${excess} minute${excess === 1 ? '' : 's'} (end at ${latestEndText} or earlier).`,
     }
   }
```

Для сравнения, тот же перевод минут в «ЧЧ:ММ» в этом файле есть ещё в двух местах, которых PR не меняет:

```js
// rule in_the_past
reason: `Start time must be strictly after the current time (${String(Math.floor(now / 60)).padStart(2, '0')}:${String(now % 60).padStart(2, '0')}).`

// rule conflict
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
reason: `Overlaps an existing booking (${fmt(bStart)}-${fmt(bEnd)}).`
```

### `README.md`

- Добавлена строка про новый файл тестов.
- Требование «Node.js 18+» заменено на «Node.js 22+ (tested with Node 24…)».
- Команда тестов `node --test prototype/tests/canBook.test.mjs` заменена на `node --test "prototype/tests/*.test.mjs"`, чтобы запускались оба файла тестов.

### `prototype/tests/durationFeedback.test.mjs` (новый, 77 строк)

Полный текст — в конце файла, в разделе 8.

## 4. До и после

| Запрос | Было | Стало |
|---|---|---|
| 12:00–14:01 (121 мин) | Duration is 121 minutes; the maximum is 120 minutes. | Duration is 121 minutes, which is over the 120-minute limit. To fit the limit, shorten the booking by 1 minute (end at 14:00 or earlier). |

Результаты тестов со слов автора, можно проверить самой (раздел 7):
- JavaScript 29/29, Python 24/24.
- Новый тест сначала падал на старом сообщении (20/22) и прошёл после исправления (22/22).
- Скриншоты «до/после» — в описании PR.

## 5. Вопросы

Пиши ответ под каждым вопросом.

### A. Правильность

**1.** Граница: 120 минут — Available, 121 — Unavailable. Где в коде эта граница? Есть ли в тестах обе стороны? Изменилось ли само условие или только текст?

Ответ:

**2.** Посчитай вручную: бронь 11:00–13:05 (660–785). Какое сообщение должен выдать код? Сходится ли твой расчёт с тем, как код считает `excess` и `latestEnd`?

Ответ:

**3.** Придумай свой пример, например длинную бронь, которая заканчивается около полуночи. Что покажет сообщение? Правильно ли выводится время (ведущие нули, 24:00)?

Ответ:

### B. Тесты

**4.** Посмотри таблицу `DECISIONS` в тестах. Какие комбинации там есть? Каких, на твой взгляд, не хватает?

Ответ:

**5.** Допустим, кто-то случайно вернёт старый текст или испортит число в сообщении. Упадёт ли какой-нибудь тест? Какой именно?

Ответ:

**6.** `Object.freeze` в тестах проверяет, что функция не изменяет список броней. На каких ветках это проверено (ok / conflict / too_long)? Нужно ли где-то ещё?

Ответ:

### C. Требования и понятность для пользователя

**7.** Issue #1 просит «сократить **или** разбить на две брони». Сообщение говорит только «сократить». Этого достаточно, или критерий выполнен не полностью?

Ответ:

**8.** Поймёт ли студент сообщение с первого раза? Что бы ты поменяла в формулировке?

Ответ:

**9.** В сообщении время в 24-часовом формате, а в поле выбора времени в интерфейсе — в 12-часовом (AM/PM). Мешает ли это?

Ответ:

**10.** Подсказка учитывает только длительность. Пример: на запрос 10:30–14:00 сообщение предложит закончить в 12:30. Но 10:30–12:30 всё равно пересекается с бронью 10:00–11:00. Это нормально, или нужно сразу показывать обе проблемы?

Ответ:

### D. Код и поддержка

**11.** Перевод минут в «ЧЧ:ММ» встречается в файле несколько раз (раздел 3). Стоит ли вынести его в одну функцию? Если да, то в этом PR или отдельной задачей?

Ответ:

**12.** Понятны ли названия переменных (`excess`, `latestEnd`, `latestEndText`) и комментарии? Лимит в тексте берётся из константы `MAX_DURATION`, а не пишется числом «120». Это хорошо или плохо?

Ответ:

### E. Безопасность и данные

**13.** Есть ли в изменениях пароли, ключи, новые библиотеки или персональные данные? Безопасно ли показывать этот текст в интерфейсе?

Ответ:

**14.** Взгляд аналитика: представь отчёт по этим броням, например загрузку аудиторий и отказы по причинам. Что тебе понадобится от полей `rule` и `reason`? Хватит ли `rule` как категории, или нужны отдельные поля (длительность, превышение)?

Ответ:

### F. Итог

**15.** Вердикт: Approve, Request changes или Comment. Одна строка — почему.

Ответ:

**16.** Какие минимум 2 комментария ты оставишь на GitHub и к каким строкам?

Ответ:

## 6. Как оставить ревью на GitHub

1. Войди на GitHub под своим аккаунтом `ttaermy` и открой https://github.com/Daruly/smart-campus-room-checker/pull/3
2. Открой вкладку **Files changed**. Наведи на нужную строку, нажми синий **+**, напиши комментарий и нажми **Start a review**. Следующие комментарии добавляй кнопкой **Add review comment**.
3. Вверху справа нажми **Review changes** (или **Submit review**). Выбери **Approve**, **Request changes** или **Comment**, напиши одну строку обоснования и нажми **Submit review**.
4. Во вкладке **Conversation** кликни на время своего ревью и скопируй ссылку из адресной строки. Её нужно прислать Али.

Комментарии можно писать на русском или английском. Ты не соавтор репозитория, поэтому твой Approve будет виден, но GitHub не засчитает его как обязательное одобрение. Для практики это не важно: доказательством служит само ревью.

## 7. Запустить тесты самой (по желанию)

Нужны Git и Node.js версии 22 или новее.

```
git clone https://github.com/Daruly/smart-campus-room-checker
cd smart-campus-room-checker
git switch fix/duration-feedback
node --test "prototype/tests/*.test.mjs"
```

## 8. Полный текст нового файла тестов

`prototype/tests/durationFeedback.test.mjs`:

```js
// Regression tests for Issue #2: duration boundary and the over-limit message (Issue #1).
// Usage (from the repository root): node --test "prototype/tests/*.test.mjs"
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canBook } from '../final/src/canBook.js'

const NOW = 540 // 09:00, same fictional "now" as the UI
const EXISTING = [[600, 660]] // 10:00-11:00, same fictional booking as the UI

test('0 minutes (720-720) -> Unavailable, start must be earlier (AC-2.1)', () => {
  const r = canBook(720, 720, NOW, false, EXISTING)
  assert.equal(r.ok, false)
  assert.equal(r.rule, 'order')
})

test('120 minutes (720-840) -> Available (AC-2.2)', () => {
  assert.deepEqual(canBook(720, 840, NOW, false, EXISTING), { ok: true, rule: null, reason: null })
})

test('121 minutes (720-841) -> Unavailable with actionable feedback (AC-2.3)', () => {
  const r = canBook(720, 841, NOW, false, EXISTING)
  assert.equal(r.ok, false)
  assert.equal(r.rule, 'too_long')
  assert.match(r.reason, /121 minutes/)
  assert.match(r.reason, /120-minute limit/)
  assert.match(r.reason, /shorten the booking by 1 minute\b/i)
  assert.match(r.reason, /14:00 or earlier/)
})

test('125 minutes (720-845) -> plural minutes in the suggestion (AC-2.3)', () => {
  const r = canBook(720, 845, NOW, false, EXISTING)
  assert.equal(r.rule, 'too_long')
  assert.match(r.reason, /shorten the booking by 5 minutes/i)
})

// Review TEST-1: assert the full { ok, rule } so a change in rule order cannot pass silently.
const DECISIONS = [
  // [start, end, blocked, expected ok, expected rule, why]
  [630, 690, false, false, 'conflict', 'overlap'],
  [660, 720, true, false, 'room_blocked', 'blocked room'],
  [660, 720, false, true, null, 'adjacent interval'],
  [540, 600, false, false, 'in_the_past', 'starts now'],
  [720, 841, true, false, 'room_blocked', 'blocked wins over too long'],
  [630, 841, false, false, 'too_long', 'too long wins over overlap'],
  [500, 700, false, false, 'in_the_past', 'in the past wins over too long'],
]
for (const [start, end, blocked, ok, rule, why] of DECISIONS) {
  test(`${why}: ${start}-${end} -> ${rule ?? 'available'} (AC-2.4)`, () => {
    const r = canBook(start, end, NOW, blocked, EXISTING)
    assert.equal(r.ok, ok)
    assert.equal(r.rule, rule)
  })
}

// Review TEST-2: the advice is about the duration limit only (chosen behaviour, see PR #3).
test('suggested end always satisfies the duration rule (AC-2.3)', () => {
  for (let start = NOW + 1; start <= 1440 - 121; start++) {
    assert.notEqual(canBook(start, start + 120, NOW, false, []).rule, 'too_long')
  }
  assert.match(canBook(630, 841, NOW, false, EXISTING).reason, /to fit the limit, shorten the booking by 91 minutes/i)
})

// Review TEST-4: end-of-day and one-digit-hour formatting.
test('suggested end near midnight and with a one-digit hour (AC-2.3)', () => {
  assert.match(canBook(1319, 1440, NOW, false, EXISTING).reason, /23:59 or earlier/)
  assert.equal(canBook(1320, 1440, NOW, false, EXISTING).ok, true)
  assert.match(canBook(1, 200, 0, false, []).reason, /02:01 or earlier/)
})

// Review TEST-3: frozen fixtures make any mutation throw, on every result path.
test('existing bookings are not mutated on ok, conflict and too_long paths (AC-2.4)', () => {
  const bookings = Object.freeze([Object.freeze([900, 960]), Object.freeze([600, 660])])
  for (const [start, end] of [[660, 720], [630, 690], [720, 841]]) {
    assert.doesNotThrow(() => canBook(start, end, NOW, false, bookings))
  }
  assert.deepEqual(bookings, [[900, 960], [600, 660]])
})
```
