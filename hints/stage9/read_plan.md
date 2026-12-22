## Hint 1

Run the file in your second tab and read the plan from the bottom. Each scan box names its table on the `Table:` line and ends with its row count.

## Hint 2

The join box sits above the two scans. Its title is the answer to the first question. The top step is the box just below `Summary`. Its row count shows how many cities came out.

## Hint 3

The join step is `'Hash Join'`. The `listings` scan ends with the number of active listings, and the top step with the number of cities that have one. Check both with a `COUNT` if you are unsure.
