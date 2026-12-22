## Hint 1

The title is in `listings`, the name is in `cities`. Which column of `listings` points at a city?

## Hint 2

Join `cities` with `ON`, matching its `id` to `city_id`. Rename the city's `name` with `AS city`.

## Hint 3

```sql
FROM listings AS l
JOIN cities AS c ON c.id = l.city_id;
```
