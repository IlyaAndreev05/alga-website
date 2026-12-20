"""python scripts/sync_prices.py /path/ALGA_analytics.xlsx [--apply]. Requires openpyxl."""
from argparse import ArgumentParser
from ast import literal_eval
from difflib import unified_diff
from math import isfinite
from pathlib import Path
import re
from openpyxl import load_workbook

parser = ArgumentParser(description="Сравнить лист «Тарифы» с публичным снимком по ID.")
parser.add_argument("book", type=Path)
parser.add_argument("--apply", action="store_true", help="Записать проверенный снимок")
args = parser.parse_args()
target = Path(__file__).resolve().parents[1] / "config/prices.ts"
before = target.read_text(encoding="utf-8")
rows = load_workbook(args.book, read_only=True)["Тарифы"].values
headers = next(rows)
required = ("ID", "Услуга", "Единица", "Цена", "Коэф", "До литров")
if any(headers.count(name) != 1 for name in required):
    parser.error("Тарифы, строка 1. Проверьте столбцы " + ", ".join(required))

def number(value):
    return type(value) in (float, int) and isfinite(value) and value > 0

data = {}
for n, row in enumerate(rows, 2):
    if not any(item is not None for item in row):
        continue
    key, label, unit, price, factor, bound = (row[headers.index(col)] for col in required)
    key = str(key)
    where = f"Тарифы, строка {n}, ID {key}"
    if key in data:
        parser.error(where + ". Повтор идентификатора")
    if not number(price) or round(price, 2) != price:
        parser.error(where + ". Требуется положительная ставка с точностью до копейки")
    if factor not in (None, .7, 1, 2) or isinstance(factor, bool):
        parser.error(where + ". Недопустимый коэффициент")
    data[key] = (where, label, unit, price, factor, bound)

def take(key):
    if key not in data:
        parser.error(f"Тарифы. Отсутствует ID {key} или ID повторяется в снимке")
    return data.pop(key)

# Public names, route groups and units have explicit schemas. Never copy a workbook's
# arbitrary text, notes, unpublished discounts or formulas into application source.
def update(match):
    line = match[0]
    key, group, desc, unit, old_price, old_factor = literal_eval(line.strip().rstrip(',').replace('null','None'))
    where, label, new_unit, price, factor, bound = take(str(key))
    if (desc, unit) != (label, new_unit) or (factor is None) != (old_factor is None) or bound is not None:
        parser.error(where + ". Изменилась схема услуги, требуется проверка единицы, названия или коэффициента")
    return line.rsplit(', ', 2)[0] + f", {price}, {factor if factor is not None else 'null'}],"

after, count = re.subn(r"^  \[\d+, .*\],$", update, before, flags=re.MULTILINE)
if count != 75:
    parser.error("Неожиданная структура каталога")
bounds = []
def tier(match):
    key = match[1]
    where, _, unit, price, factor, bound = take(key)
    if unit != 'шт.' or factor is not None or not number(bound) or (bounds and bound <= bounds[-1]):
        parser.error(where + ". Объёмные границы FBS должны строго возрастать")
    bounds.append(bound)
    return f"  {{ id: '{key}', max: {bound}, price: {price} }},"

after = re.sub(r"^  \{ id: '([A-Z]+)', max: [\d.]+, price: [\d.]+ \},$", tier, after, flags=re.MULTILINE)
if len(bounds) != 6 or bounds[-1] != 100:
    parser.error("Требуются шесть категорий FBS до 100 литров")
where, _, unit, price, factor, bound = take("storage")
if factor is not None or bound is not None or unit != 'л × сутки':
    parser.error(where + ". Проверьте параметры хранения FBS")
after, count = re.subn(r"export const storageRate = [\d.]+;", f"export const storageRate = {price};", after)
if count != 1 or data:
    parser.error("Ошибка схемы или неизвестные ID " + ", ".join(data))
if before == after:
    print("Тарифы совпадают. Проверено 82 позиции")
else:
    print(''.join(unified_diff(before.splitlines(True),after.splitlines(True),'config/prices.ts','Тарифы')))
    if args.apply:
        target.write_text(after, encoding='utf-8')
        print("Снимок обновлён. Пересоберите сайт и проверьте контрольные примеры.")
    else:
        print("Для записи проверенных изменений повторите с --apply")
