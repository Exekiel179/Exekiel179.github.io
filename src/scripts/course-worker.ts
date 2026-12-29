import { runTests } from "../courses/run";
addEventListener("message", (e) => { const { helpers, code, fn, tests } = e.data; postMessage(runTests(helpers, code, fn, tests)); });
postMessage("ready");
