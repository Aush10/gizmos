// Registers every built-in function. To add a function: write it in the right folder,
// export it in a list, and add that list here.

import { registerFunctions } from "./registry.ts";
import { aggregateFunctions } from "./math/aggregate.ts";
import { roundingFunctions } from "./math/rounding.ts";
import { arithmeticFunctions } from "./math/arithmetic.ts";
import { randomFunctions } from "./math/random.ts";
import { conditionalFunctions } from "./logic/conditionals.ts";
import { errorHandlingFunctions } from "./logic/errorHandling.ts";
import { booleanFunctions } from "./logic/booleans.ts";
import { typeCheckFunctions } from "./logic/typeChecks.ts";
import { sliceFunctions } from "./text/measureAndSlice.ts";
import { searchFunctions } from "./text/searchAndReplace.ts";
import { caseFunctions } from "./text/caseAndClean.ts";
import { joinFunctions } from "./text/join.ts";
import { regexFunctions } from "./text/regex.ts";
import { vlookupFunctions } from "./lookup/vlookup.ts";
import { xlookupFunctions } from "./lookup/xlookup.ts";
import { lookupFunctions } from "./lookup/lookup.ts";
import { indexMatchFunctions } from "./lookup/indexMatch.ts";
import { generateFunctions } from "./array/generate.ts";
import { reshapeFunctions } from "./array/reshape.ts";
import { filterFunctions } from "./array/filter.ts";
import { lambdaFunctions } from "./lambda/lambda.ts";
import { mapFunctions } from "./lambda/mapAndMake.ts";
import { reduceFunctions } from "./lambda/reduceAndScan.ts";
import { byLineFunctions } from "./lambda/byRowCol.ts";
import { stackFunctions } from "./array/stack.ts";
import { uniqueFunctions } from "./array/unique.ts";
import { conditionalAggregateFunctions } from "./math/conditionalAggregates.ts";
import { convertFunctions } from "./text/convertAndLink.ts";
import { currentDateFunctions } from "./dates/currentDate.ts";
import { buildDateFunctions } from "./dates/buildDate.ts";
import { datePartFunctions } from "./dates/dateParts.ts";
import { dateMathFunctions } from "./dates/dateMath.ts";
import { sortFunctions } from "./array/sort.ts";
import { textFormatFunctions } from "./text/textFormat.ts";
import { iterateFunctions } from "./logic/iterate.ts";

registerFunctions([
  ...aggregateFunctions, ...roundingFunctions, ...arithmeticFunctions, ...randomFunctions,
  ...conditionalFunctions, ...errorHandlingFunctions, ...booleanFunctions, ...typeCheckFunctions,
  ...sliceFunctions, ...searchFunctions, ...caseFunctions, ...joinFunctions, ...regexFunctions,
  ...vlookupFunctions, ...xlookupFunctions, ...lookupFunctions, ...indexMatchFunctions,
  ...generateFunctions, ...reshapeFunctions, ...filterFunctions,
  ...lambdaFunctions, ...mapFunctions, ...reduceFunctions, ...byLineFunctions,
  ...stackFunctions, ...uniqueFunctions, ...conditionalAggregateFunctions, ...convertFunctions,
  ...currentDateFunctions, ...buildDateFunctions, ...datePartFunctions, ...dateMathFunctions,
  ...sortFunctions, ...textFormatFunctions, ...iterateFunctions,
]);
