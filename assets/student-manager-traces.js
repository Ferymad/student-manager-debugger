/* Trace data for the Student Manager debugger lesson.
   The numbers are scaled down so every step fits on screen:
   - startup seeds 3 students instead of 100,000;
   - the growth demo uses a 2-slot array instead of 10.
   The code and the logic are unchanged. */

(function () {
  "use strict";

  var TODAY = "2026-11-28";

  var SECTIONS = {
    "runner-main": {
      file: "Runner.java",
      start: 3,
      lines: [
        "public class Runner {",
        "\tpublic static void main(String[] args) {",
        "\t\tMenu m = new Menu();",
        "\t\tm.start();",
        "\t}",
        "}"
      ]
    },

    "menu-fields": {
      file: "Menu.java",
      start: 8,
      lines: [
        "public class Menu {",
        "\tprivate StudentManager sm = new StudentManager();",
        "\tprivate Scanner s;",
        "\tprivate boolean keepRunning = true;",
        "",
        "\tpublic Menu() {",
        "\t\ts = new Scanner(System.in);",
        "\t}"
      ]
    },

    "menu-start": {
      file: "Menu.java",
      start: 17,
      lines: [
        "\tpublic void start() {",
        "\t\twhile (keepRunning) {",
        "\t\t\tshowOptions();",
        "",
        "\t\t\tint choice = Integer.parseInt(s.next());",
        "\t\t\tswitch (choice) {",
        "\t\t\t\tcase 1 -> add();",
        "\t\t\t\tcase 2 -> delete();",
        "\t\t\t\tcase 3 -> findByID();",
        "\t\t\t\tcase 4 -> findStudentsByFirstname();",
        "\t\t\t\tcase 5 -> getTotal();",
        "\t\t\t\tcase 6 -> keepRunning = false;",
        "\t\t\t\tdefault-> out.println(\"[Error] Invalid Selection\");",
        "\t\t\t}",
        "\t\t}",
        "\t\tout.println(\"[INFO] Exiting...Bye!\");",
        "\t}"
      ]
    },

    "menu-add": {
      file: "Menu.java",
      start: 35,
      lines: [
        "\tprivate void add() {",
        "\t\tout.println(\"[INFO] Add a Student\");",
        "",
        "\t\tout.println(\"Enter Student ID>\");",
        "\t\tString sid = s.next();",
        "",
        "\t\tout.println(\"Enter Student Firstname>\");",
        "\t\tString fname = s.next();",
        "",
        "\t\tout.println(\"Enter Student Surname>\");",
        "\t\tString surname = s.next();",
        "",
        "\t\tStudent tmp = new Student(sid, fname, surname, ",
        "\t\t\t\tLocalDate.now(), new Address(\"Galway\"), Course.SOFT_DEV);",
        "\t\tsm.add(tmp);",
        "\t}"
      ]
    },

    "menu-delete": {
      file: "Menu.java",
      start: 52,
      lines: [
        "\tprivate void delete() {",
        "\t\tout.println(\"[INFO] Delete a Student\");",
        "\t\tout.println(\"Enter Student ID>\");",
        "\t\tString sid = s.next();",
        "",
        "\t\tif (sm.delete(sid)) {",
        "\t\t\tout.println(\"[INFO] Student \" + sid + \" deleted.\");",
        "\t\t}else {",
        "\t\t\tout.println(\"[INFO] Cannot find Student \" + sid);",
        "\t\t}",
        "\t}"
      ]
    },

    "menu-find": {
      file: "Menu.java",
      start: 64,
      lines: [
        "\tprivate void findByID() {",
        "\t\tout.println(\"[INFO] Find Student by ID\");",
        "\t\tout.println(\"Enter Student ID>\");",
        "\t\tString sid = s.next();",
        "\t\tStudent student = sm.getStudentByID(sid);",
        "",
        "\t\tif (student != null) {",
        "\t\t\tout.println(student);",
        "\t\t}else {",
        "\t\t\tout.println(\"[INFO] Cannot find Student \" + sid);",
        "\t\t}",
        "\t}"
      ]
    },

    "sm-fields": {
      file: "StudentManager.java",
      start: 6,
      lines: [
        "public class StudentManager {",
        "\tprivate static final int INITIAL_CAPACITY = 10;",
        "\tprivate Student[] student = null;",
        "",
        "\tpublic StudentManager() {",
        "\t\tstudent = new Student[INITIAL_CAPACITY];",
        "\t\tinit();",
        "\t}"
      ]
    },

    "sm-add": {
      file: "StudentManager.java",
      start: 15,
      lines: [
        "\tpublic void add(Student s) {",
        "\t\tfor (int i = 0; i < student.length; i++) {",
        "\t\t\tif (student[i] == null) {",
        "\t\t\t\tstudent[i] = s;",
        "\t\t\t\treturn;",
        "\t\t\t}",
        "\t\t}",
        "",
        "\t\tint index = getExpandedIndex();",
        "\t\tstudent[index] = s;",
        "\t}"
      ]
    },

    "sm-expand": {
      file: "StudentManager.java",
      start: 27,
      lines: [
        "\tprivate int getExpandedIndex() {",
        "\t\tStudent[] temp = new Student[student.length * 2];",
        "\t\tfor (int i = 0; i < student.length; i++) {",
        "\t\t\ttemp[i] = student[i];",
        "\t\t}",
        "",
        "\t\tint index = student.length;",
        "\t\tstudent = temp;",
        "\t\treturn index;",
        "\t}"
      ]
    },

    "sm-delete": {
      file: "StudentManager.java",
      start: 38,
      lines: [
        "\tpublic boolean delete(String sid) {",
        "\t\tfor (int i = 0; i < student.length; i++) {",
        "\t\t\tif (student[i] != null && student[i].sid().equals(sid)) {",
        "\t\t\t\tstudent[i] = null;",
        "\t\t\t\treturn true;",
        "\t\t\t}",
        "\t\t}",
        "\t\treturn false;",
        "\t}"
      ]
    },

    "sm-find": {
      file: "StudentManager.java",
      start: 48,
      lines: [
        "\tpublic Student getStudentByID(String sid) {",
        "\t\tfor (int i = 0; i < student.length; i++) {",
        "\t\t\tif (student[i] != null && student[i].sid().equals(sid)) {",
        "\t\t\t\treturn student[i];",
        "\t\t\t}",
        "\t\t}",
        "\t\treturn null;",
        "\t}"
      ]
    },

    "sm-init": {
      file: "StudentManager.java",
      start: 88,
      lines: [
        "\tprivate void init() {",
        "\t\tThreadLocalRandom rand = ThreadLocalRandom.current();",
        "",
        "\t\tString[] fnames = {\"Joe\", \"Jane\", \"Anne\", \"Pat\"};",
        "\t\tString[] surnames = {\"Smith\", \"Murphy\", \"Burke\", \"O'Brien\"};",
        "\t\tCourse[] courses = Course.values();",
        "",
        "\t\tint max = 1_00_000;",
        "\t\tlong start = System.currentTimeMillis();",
        "",
        "\t\tfor (int i = 0; i < max; i++) {",
        "\t\t\tStudent rs = new Student(\"G00\" + i, ",
        "\t\t\t\t\tfnames[rand.nextInt(0, fnames.length)], ",
        "\t\t\t\t\tsurnames[rand.nextInt(0, surnames.length)], ",
        "\t\t\t\t\tLocalDate.now(), ",
        "\t\t\t\t\tnew Address(\"Galway\"), ",
        "\t\t\t\t\tcourses[rand.nextInt(0, courses.length)] ",
        "\t\t\t);",
        "\t\t\tadd(rs);",
        "\t\t}",
        "",
        "\t\tSystem.out.println(\"Time (ms): \" + (System.currentTimeMillis() - start));",
        "\t}"
      ]
    },

    "student-record": {
      file: "Student.java",
      start: 5,
      lines: [
        "public record Student(String sid, String firstname, String surname, ",
        "\t\tLocalDate dob, Address address, Course course) {",
        "}"
      ]
    },

    "address-record": {
      file: "Address.java",
      start: 3,
      lines: [
        "public record Address(String addresss) {",
        "}"
      ]
    }
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function obj(id, type, fields, extra) {
    var o = { id: id, kind: "object", type: type, fields: fields || {} };
    if (extra) {
      Object.keys(extra).forEach(function (key) {
        o[key] = extra[key];
      });
    }
    return o;
  }

  function rec(id, type, fields) {
    return { id: id, kind: "record", type: type, fields: fields || {} };
  }

  function arr(id, slots) {
    return { id: id, kind: "array", type: "Student[]", slots: slots.slice() };
  }

  function address(id) {
    return rec(id, "Address", { addresss: '"Galway"' });
  }

  function student(id, sid, first, last, addressId, course) {
    return rec(id, "Student", {
      sid: '"' + sid + '"',
      firstname: '"' + first + '"',
      surname: '"' + last + '"',
      dob: '"' + TODAY + '"',
      address: addressId,
      course: course
    });
  }

  function courseCard() {
    return {
      id: "Course",
      kind: "enum",
      type: "Course",
      fields: {
        constants: "SOFT_DEV, DATA_ANA, WEB_DEV, CHEM, PHYS, MEDI, ACC"
      },
      note: "Each constant also stores a course name and a faculty."
    };
  }

  var MENU = [
    "*******************************",
    "**    Student Manager 1.0    **",
    "*******************************",
    "(1) Add a Student",
    "(2) Delete a Student",
    "(3) Find Student by ID",
    "(4) Find Students by Firstname",
    "(5) Get Total Student Number",
    "(6) Quit",
    "Select an Option [1-6]>"
  ];

  function baseHeap() {
    return {
      "Menu@1": obj("Menu@1", "Menu", {
        sm: "StudentManager@2",
        s: "Scanner@12",
        keepRunning: "true"
      }),
      "StudentManager@2": obj(
        "StudentManager@2",
        "StudentManager",
        { student: "Student[]@3" },
        { statics: { INITIAL_CAPACITY: "10" } }
      ),
      "Student[]@3": arr("Student[]@3", [
        "Student@4",
        "Student@7",
        "Student@10",
        null,
        null,
        null,
        null,
        null,
        null,
        null
      ]),
      "Student@4": student("Student@4", "G000", "Jane", "Smith", "Address@5", "SOFT_DEV"),
      "Address@5": address("Address@5"),
      "Student@7": student("Student@7", "G001", "Joe", "Murphy", "Address@8", "DATA_ANA"),
      "Address@8": address("Address@8"),
      "Student@10": student("Student@10", "G002", "Anne", "Burke", "Address@11", "CHEM"),
      "Address@11": address("Address@11"),
      "Scanner@12": obj("Scanner@12", "Scanner", { source: "System.in" }),
      Course: courseCard()
    };
  }

  function baseState(tokens) {
    return {
      heap: baseHeap(),
      stack: [
        {
          owner: "Runner",
          method: "main",
          section: "runner-main",
          line: 6,
          locals: { args: "String[0]", m: "Menu@1" }
        },
        {
          owner: "Menu",
          method: "start",
          section: "menu-start",
          line: 21,
          locals: { this: "Menu@1" }
        }
      ],
      output: MENU.slice(),
      input: { tokens: tokens || [], pos: 0 }
    };
  }

  function Builder(initial, tokens) {
    this.state = initial
      ? clone(initial)
      : {
          heap: {},
          stack: [],
          output: [],
          input: { tokens: tokens || [], pos: 0 }
        };
    this.steps = [];
  }

  Builder.prototype.frame = function (owner, method, section, line, locals) {
    this.state.stack.push({
      owner: owner,
      method: method,
      section: section,
      line: line,
      locals: locals ? clone(locals) : {}
    });
    return this;
  };

  Builder.prototype.pop = function () {
    this.state.stack.pop();
    return this;
  };

  Builder.prototype.top = function () {
    return this.state.stack[this.state.stack.length - 1];
  };

  Builder.prototype.line = function (section, line, locals) {
    var frame = this.top();
    if (frame) {
      frame.section = section;
      frame.line = line;
      if (locals) {
        Object.keys(locals).forEach(function (key) {
          frame.locals[key] = locals[key];
        });
      }
    }
    return this;
  };

  Builder.prototype.local = function (name, value) {
    var frame = this.top();
    if (frame) frame.locals[name] = value;
    return this;
  };

  Builder.prototype.unset = function (name) {
    var frame = this.top();
    if (frame) delete frame.locals[name];
    return this;
  };

  Builder.prototype.alloc = function (o) {
    this.state.heap[o.id] = o;
    return this;
  };

  Builder.prototype.set = function (id, field, value) {
    if (this.state.heap[id]) this.state.heap[id].fields[field] = value;
    return this;
  };

  Builder.prototype.slot = function (id, index, value) {
    if (this.state.heap[id] && this.state.heap[id].slots) {
      this.state.heap[id].slots[index] = value;
    }
    return this;
  };

  Builder.prototype.print = function (text) {
    this.state.output.push(text);
    return this;
  };

  Builder.prototype.read = function () {
    this.state.input.pos += 1;
    return this;
  };

  Builder.prototype.snap = function (section, line, note, why, extra) {
    var step = {
      section: section,
      line: line,
      lineEnd: line,
      note: note,
      why: why || "",
      stack: clone(this.state.stack),
      heap: clone(this.state.heap),
      output: this.state.output.slice(),
      input: clone(this.state.input)
    };
    if (extra) {
      Object.keys(extra).forEach(function (key) {
        step[key] = extra[key];
      });
    }
    this.steps.push(step);
    return this;
  };

  /* ---------------------------------------------------------------
     Scenario 1: startup
     --------------------------------------------------------------- */

  function buildStartup() {
    var b = new Builder(null, ["6"]);

    b.frame("Runner", "main", "runner-main", 4, { args: "String[0]" });
    b.snap(
      "runner-main",
      4,
      "The JVM found `Runner.main` and entered it. `args` is an empty `String[]` because no command-line arguments were passed.",
      "`main` is the entry point. This is the first line that runs."
    );

    b.alloc(obj("Menu@1", "Menu", { sm: "null", s: "null", keepRunning: "false" }));
    b.line("runner-main", 5);
    b.snap(
      "runner-main",
      5,
      "`new Menu()` allocated a `Menu` object. Its fields are still at their defaults: `sm` and `s` are `null`, `keepRunning` is `false`.",
      "Allocation and construction are separate. The field initializers run next."
    );

    b.frame("Menu", "Menu()", "menu-fields", 9, { this: "Menu@1" });
    b.alloc(
      obj("StudentManager@2", "StudentManager", { student: "null" }, {
        statics: { INITIAL_CAPACITY: "10" }
      })
    );
    b.snap(
      "menu-fields",
      9,
      "Entering Menu's field initializer for `sm`. `new StudentManager()` has allocated a `StudentManager`, but its constructor has not run yet.",
      "`sm` stays `null` until that constructor returns."
    );

    b.frame("StudentManager", "StudentManager()", "sm-fields", 10, {
      this: "StudentManager@2"
    });
    b.snap(
      "sm-fields",
      10,
      "We are inside the `StudentManager` constructor. Its `student` field is still `null`.",
      "A constructor is the block that runs automatically after `new`."
    );

    b.alloc(arr("Student[]@3", new Array(10).fill(null)));
    b.set("StudentManager@2", "student", "Student[]@3");
    b.line("sm-fields", 11);
    b.snap(
      "sm-fields",
      11,
      "`new Student[10]` created ten slots, all `null`. The manager now points at this array.",
      "An array's length is fixed at creation. Replacing the array is the only way to grow."
    );

    b.line("sm-fields", 12);
    b.snap(
      "sm-fields",
      12,
      "The constructor calls `init()`. Execution is about to jump into that method.",
      "`init` is private, so only `StudentManager` can call it."
    );

    b.frame("StudentManager", "init", "sm-init", 89, { this: "StudentManager@2" });
    b.line("sm-init", 96, {
      rand: "ThreadLocalRandom",
      fnames: '{"Joe","Jane","Anne","Pat"}',
      surnames: '{"Smith","Murphy","Burke","O\'Brien"}',
      courses: "Course[7]",
      max: "3 (simulated)",
      start: "timestamp"
    });
    b.snap(
      "sm-init",
      96,
      "Inside `init`, the tools are ready: a random generator, two name lists, the course list, `max = 3` (simulated), and a start timestamp.",
      "The real `max` is 100,000. We shrink it so you can see every iteration."
    );

    b.line("sm-init", 98, { i: "0" });
    b.snap(
      "sm-init",
      98,
      "The `for` loop starts with `i = 0`.",
      "`i` counts which student is being created."
    );

    b.alloc(address("Address@5"));
    b.alloc(student("Student@4", "G000", "Jane", "Smith", "Address@5", "SOFT_DEV"));
    b.line("sm-init", 99, { i: "0", rs: "Student@4" });
    b.snap(
      "sm-init",
      99,
      "Iteration 0 creates `Address@5` and `Student@4` (`G000`, Jane Smith). `rs` points to the new Student.",
      "`new Address(\"Galway\")` runs first, then the Student record stores the reference. The real app randomises the name; we fixed it."
    );

    b.line("sm-init", 106);
    b.snap(
      "sm-init",
      106,
      "`init` calls `add(rs)`. Execution is about to enter the store's `add` method.",
      "Java passes the reference, not a copy of the object."
    );

    b.frame("StudentManager", "add", "sm-add", 16, {
      this: "StudentManager@2",
      s: "Student@4",
      i: "0"
    });
    b.snap(
      "sm-add",
      16,
      "Inside `add`, the parameter `s` refers to `Student@4`. Slot 0 is `null`, so this is where the Student will go.",
      "The loop stops at the first empty slot."
    );

    b.line("sm-add", 18);
    b.slot("Student[]@3", 0, "Student@4");
    b.snap(
      "sm-add",
      18,
      "`student[0] = s` stores the reference `Student@4` in slot 0.",
      "The array holds references; the Student object itself stays in the heap."
    );

    b.line("sm-add", 19);
    b.snap(
      "sm-add",
      19,
      "`return` exits `add` immediately. The rest of the loop is skipped.",
      "One `return` ends the method; the caller continues."
    );

    b.pop();
    b.unset("rs");
    b.line("sm-init", 98, { i: "1" });
    b.snap(
      "sm-init",
      98,
      "Back in `init`. The loop increments `i` to 1 and checks `i < max`.",
      "The next iteration creates the second student."
    );

    b.alloc(address("Address@8"));
    b.alloc(student("Student@7", "G001", "Joe", "Murphy", "Address@8", "DATA_ANA"));
    b.line("sm-init", 99, { i: "1", rs: "Student@7" });
    b.snap(
      "sm-init",
      99,
      "Iteration 1 creates `Address@8` and `Student@7` (`G001`, Joe Murphy). `rs` now points to `Student@7`.",
      "A new Student is created each iteration; the old one stays in the heap through the array."
    );

    b.line("sm-init", 106);
    b.snap(
      "sm-init",
      106,
      "`init` calls `add(rs)` again, this time with `Student@7`.",
      "Same method, new argument."
    );

    b.frame("StudentManager", "add", "sm-add", 16, {
      this: "StudentManager@2",
      s: "Student@7",
      i: "0"
    });
    b.snap(
      "sm-add",
      16,
      "Inside `add`, slot 0 is occupied, so the loop moves on to slot 1.",
      "`add` always fills the first `null`."
    );

    b.line("sm-add", 18, { i: "1" });
    b.slot("Student[]@3", 1, "Student@7");
    b.snap(
      "sm-add",
      18,
      "Slot 1 is `null`, so `student[1] = s` stores `Student@7`.",
      "The array fills from the front, not from the end."
    );

    b.line("sm-add", 19);
    b.snap("sm-add", 19, "`add` returns again.", "The caller resumes after the call.");

    b.pop();
    b.unset("rs");
    b.line("sm-init", 98, { i: "2" });
    b.snap(
      "sm-init",
      98,
      "Back in `init` with `i = 2`. The loop creates one more student.",
      "`max` is 3, so the iterations are 0, 1 and 2."
    );

    b.alloc(address("Address@11"));
    b.alloc(student("Student@10", "G002", "Anne", "Burke", "Address@11", "CHEM"));
    b.line("sm-init", 99, { i: "2", rs: "Student@10" });
    b.snap(
      "sm-init",
      99,
      "Iteration 2 creates `Address@11` and `Student@10` (`G002`, Anne Burke).",
      "Three Students now exist, but only slots 0-2 are filled."
    );

    b.line("sm-init", 106);
    b.snap(
      "sm-init",
      106,
      "`init` calls `add(rs)` with `Student@10`.",
      "This is the last call before the loop ends."
    );

    b.frame("StudentManager", "add", "sm-add", 16, {
      this: "StudentManager@2",
      s: "Student@10",
      i: "2"
    });
    b.snap(
      "sm-add",
      16,
      "Inside `add`, slots 0 and 1 are occupied. The loop reaches slot 2, which is `null`.",
      "The scan is linear: 0, 1, 2, and so on."
    );

    b.line("sm-add", 18);
    b.slot("Student[]@3", 2, "Student@10");
    b.snap(
      "sm-add",
      18,
      "`student[2] = s` stores `Student@10`.",
      "Slot 2 is the last filled slot."
    );

    b.line("sm-add", 19);
    b.snap("sm-add", 19, "`add` returns.", "The next thing is the loop update.");

    b.pop();
    b.line("sm-init", 98, { i: "3" });
    b.unset("rs");
    b.snap(
      "sm-init",
      98,
      "`i` becomes 3. `3 < 3` is false, so the loop ends.",
      "A `for` loop stops when its condition is false."
    );

    b.unset("i");
    b.line("sm-init", 109, { elapsed: "12 ms (simulated)" });
    b.print("Time (ms): 12");
    b.snap(
      "sm-init",
      109,
      "`init` prints the elapsed time. This is the `Time (ms):` line you see before the menu.",
      "In the real app this took about 685 ms for 100,000 students. Here it is simulated."
    );

    b.pop();
    b.line("sm-fields", 13);
    b.snap(
      "sm-fields",
      13,
      "`init` returns. The `StudentManager` constructor is finished.",
      "The manager is complete: its array holds three students."
    );

    b.pop();
    b.line("menu-fields", 9);
    b.set("Menu@1", "sm", "StudentManager@2");
    b.snap(
      "menu-fields",
      9,
      "Back in Menu's field initializer. The finished `StudentManager` reference is now stored in `sm`.",
      "The field assignment happens after the constructor returns."
    );

    b.line("menu-fields", 11);
    b.set("Menu@1", "keepRunning", "true");
    b.snap(
      "menu-fields",
      11,
      "The next field initializer sets `keepRunning = true`.",
      "This flag keeps the menu loop running until the user chooses 6."
    );

    b.line("menu-fields", 14);
    b.alloc(obj("Scanner@12", "Scanner", { source: "System.in" }));
    b.set("Menu@1", "s", "Scanner@12");
    b.snap(
      "menu-fields",
      14,
      "The `Menu` constructor body creates a `Scanner` for keyboard input and stores it in `s`.",
      "`System.in` is the terminal's input stream."
    );

    b.pop();
    b.line("runner-main", 5, { m: "Menu@1" });
    b.snap(
      "runner-main",
      5,
      "The `Menu` constructor returns. `m` now refers to the finished `Menu`.",
      "Only now is `new Menu()` complete."
    );

    b.line("runner-main", 6);
    b.snap(
      "runner-main",
      6,
      "`m.start()` is called. Execution is about to enter the menu loop.",
      "The menu cannot start until the Menu and its StudentManager are fully built."
    );

    b.frame("Menu", "start", "menu-start", 19, { this: "Menu@1" });
    MENU.forEach(function (line) {
      b.print(line);
    });
    b.snap(
      "menu-start",
      19,
      "Inside `start`, `showOptions()` prints the six choices. The app is now waiting at the prompt.",
      "The prompt is printed with `println`, so the cursor moves to the next line."
    );

    b.line("menu-start", 21, { choice: "6" });
    b.read();
    b.print("> 6");
    b.snap(
      "menu-start",
      21,
      "`s.next()` reads the text `6`, and `Integer.parseInt` converts it to the number 6. `choice` is now 6.",
      "`next()` returns a `String`; `parseInt` turns it into an `int`."
    );

    b.line("menu-start", 22);
    b.snap(
      "menu-start",
      22,
      "`switch` compares `choice` with each case. It matches `case 6`.",
      "Each case calls one private method."
    );

    b.line("menu-start", 28);
    b.set("Menu@1", "keepRunning", "false");
    b.snap(
      "menu-start",
      28,
      "`case 6` sets `keepRunning = false`.",
      "That is the only action option 6 performs."
    );

    b.line("menu-start", 18);
    b.unset("choice");
    b.snap(
      "menu-start",
      18,
      "The `while` condition is now false, so the loop ends.",
      "Execution continues on the line after the loop."
    );

    b.line("menu-start", 32);
    b.print("[INFO] Exiting...Bye!");
    b.snap(
      "menu-start",
      32,
      "The line after the loop prints `[INFO] Exiting...Bye!`.",
      "This always runs when the loop ends."
    );

    b.pop();
    b.pop();
    b.line("runner-main", 7);
    b.snap(
      "runner-main",
      7,
      "`start` returns, then `main` returns. The JVM ends the program.",
      "When the last non-daemon thread ends, the program exits."
    );

    return b.steps;
  }

  /* ---------------------------------------------------------------
     Scenario 2: add a student
     --------------------------------------------------------------- */

  function buildAdd() {
    var b = new Builder(baseState(["1", "G100", "Ada", "Lovelace"]));

    b.line("menu-start", 21, { choice: "1" });
    b.read();
    b.print("> 1");
    b.snap(
      "menu-start",
      21,
      "`s.next()` reads `1`; `Integer.parseInt` turns it into the number 1. `choice` is now 1.",
      "The menu reads one whitespace-delimited word at a time."
    );

    b.line("menu-start", 22);
    b.snap(
      "menu-start",
      22,
      "`switch` matches `case 1`, so it will call `add()`.",
      "Each option maps to one private method."
    );

    b.line("menu-start", 23);
    b.snap(
      "menu-start",
      23,
      "`case 1` calls `Menu.add()`. Execution is about to enter it.",
      "The old `start` frame stays underneath while `add` runs."
    );

    b.frame("Menu", "add", "menu-add", 36, { this: "Menu@1" });
    b.print("[INFO] Add a Student");
    b.snap("menu-add", 36, "Inside `add`, the heading is printed.", "The console is how this app talks to the user.");

    b.line("menu-add", 39, { sid: '"G100"' });
    b.print("Enter Student ID>");
    b.read();
    b.print("> G100");
    b.snap(
      "menu-add",
      39,
      "The app prompts for an ID, and `s.next()` reads `G100` into `sid`.",
      "`next()` stops at whitespace; it does not read a whole line."
    );

    b.line("menu-add", 42, { fname: '"Ada"' });
    b.print("Enter Student Firstname>");
    b.read();
    b.print("> Ada");
    b.snap(
      "menu-add",
      42,
      "The next prompt reads `Ada` into `fname`.",
      "The Scanner keeps consuming tokens from the same input stream."
    );

    b.line("menu-add", 45, { surname: '"Lovelace"' });
    b.print("Enter Student Surname>");
    b.read();
    b.print("> Lovelace");
    b.snap(
      "menu-add",
      45,
      "The last prompt reads `Lovelace` into `surname`.",
      "All three pieces of text are now local variables in `Menu.add`."
    );

    b.alloc(address("Address@14"));
    b.alloc(student("Student@13", "G100", "Ada", "Lovelace", "Address@14", "SOFT_DEV"));
    b.line("menu-add", 47, { tmp: "Student@13" });
    b.snap(
      "menu-add",
      47,
      "`new Student(...)` builds `Student@13` from the three inputs, today's date, a new `Address`, and `Course.SOFT_DEV`.",
      "The Address is created first. `SOFT_DEV` is a Course constant; inside it are \"Software Development\" and \"Computing\".",
      { lineEnd: 48 }
    );

    b.line("menu-add", 49);
    b.snap(
      "menu-add",
      49,
      "`sm.add(tmp)` calls the store's `add` method. Execution is about to enter it.",
      "`Menu.add` and `StudentManager.add` are different methods with the same name."
    );

    b.frame("StudentManager", "add", "sm-add", 16, {
      this: "StudentManager@2",
      s: "Student@13",
      i: "3"
    });
    b.snap(
      "sm-add",
      16,
      "Inside the store's `add`, slots 0, 1 and 2 are occupied. The loop reaches slot 3, which is `null`.",
      "The scan checks each slot in order."
    );

    b.line("sm-add", 18);
    b.slot("Student[]@3", 3, "Student@13");
    b.snap(
      "sm-add",
      18,
      "`student[3] = s` stores `Student@13` in the first free slot.",
      "The new Student is now reachable from the array."
    );

    b.line("sm-add", 19);
    b.snap("sm-add", 19, "`StudentManager.add` returns.", "The caller resumes at the next line.");

    b.pop();
    b.pop();
    b.line("menu-start", 19);
    MENU.forEach(function (line) {
      b.print(line);
    });
    b.snap(
      "menu-start",
      19,
      "Both `add` methods return. The menu loop repeats and prints the options again.",
      "The new Student stays in the array after the method returns."
    );

    b.line("menu-start", 21);
    b.unset("choice");
    b.snap(
      "menu-start",
      21,
      "The program is waiting for the next choice. The input stream still holds any remaining tokens.",
      "The loop will run until the user chooses 6."
    );

    return b.steps;
  }

  /* ---------------------------------------------------------------
     Scenario 3: find by ID
     --------------------------------------------------------------- */

  function buildFind() {
    var b = new Builder(baseState(["3", "G002"]));

    b.line("menu-start", 21, { choice: "3" });
    b.read();
    b.print("> 3");
    b.snap(
      "menu-start",
      21,
      "`s.next()` reads `3`; `choice` becomes 3.",
      "Options are read as text, then parsed into an `int`."
    );

    b.line("menu-start", 22);
    b.snap("menu-start", 22, "`switch` matches `case 3`.", "It will call `findByID()`.");

    b.line("menu-start", 25);
    b.snap(
      "menu-start",
      25,
      "`case 3` calls `Menu.findByID()`. Execution is about to enter it.",
      "The `start` frame stays below it."
    );

    b.frame("Menu", "findByID", "menu-find", 65, { this: "Menu@1" });
    b.print("[INFO] Find Student by ID");
    b.snap("menu-find", 65, "Inside `findByID`, the heading is printed.", "Then it asks for the ID to search for.");

    b.line("menu-find", 67, { sid: '"G002"' });
    b.print("Enter Student ID>");
    b.read();
    b.print("> G002");
    b.snap(
      "menu-find",
      67,
      "The prompt reads `G002` into `sid`.",
      "This is the value the search will compare against."
    );

    b.line("menu-find", 68);
    b.snap(
      "menu-find",
      68,
      "`sm.getStudentByID(sid)` is called. Execution is about to enter the store.",
      "The argument is the same reference to the text `G002`."
    );

    b.frame("StudentManager", "getStudentByID", "sm-find", 49, {
      this: "StudentManager@2",
      sid: '"G002"',
      i: "0"
    });
    b.snap(
      "sm-find",
      49,
      "Inside the store, slot 0 holds `G000`. `sid().equals(\"G002\")` is false, so the loop continues.",
      "`sid()` is the record's accessor; `equals` compares the text."
    );

    b.line("sm-find", 49, { i: "1" });
    b.snap(
      "sm-find",
      49,
      "Slot 1 holds `G001`. Not equal either, so `i` becomes 2.",
      "The search is a linear scan."
    );

    b.line("sm-find", 49, { i: "2" });
    b.snap(
      "sm-find",
      49,
      "Slot 2 holds `G002`. The condition is true.",
      "The method found the matching Student."
    );

    b.line("sm-find", 51);
    b.snap(
      "sm-find",
      51,
      "`return student[i]` returns `Student@10` to the caller.",
      "The method returns a reference to the existing object; it does not copy it."
    );

    b.pop();
    b.line("menu-find", 68, { student: "Student@10" });
    b.snap(
      "menu-find",
      68,
      "The returned reference is stored in the local variable `student`.",
      "`student` now points at the same object as `student[2]`."
    );

    b.line("menu-find", 71);
    b.print("Student[sid=G002, firstname=Anne, surname=Burke, dob=2026-11-28, address=Address[addresss=Galway], course=CHEM]");
    b.snap(
      "menu-find",
      71,
      "`out.println(student)` prints the record. Java calls the record's generated `toString()`, which shows every field.",
      "Records get `toString()` for free, which is why the output is readable."
    );

    b.pop();
    b.line("menu-start", 19);
    MENU.forEach(function (line) {
      b.print(line);
    });
    b.snap(
      "menu-start",
      19,
      "`findByID` returns. The menu loop repeats and prints the options again.",
      "Nothing was changed in the store; a search only reads."
    );

    b.line("menu-start", 21);
    b.unset("choice");
    b.snap(
      "menu-start",
      21,
      "The program is waiting for the next choice.",
      "The loop continues until the user chooses 6."
    );

    return b.steps;
  }

  /* ---------------------------------------------------------------
     Scenario 4: delete a student
     --------------------------------------------------------------- */

  function buildDelete() {
    var b = new Builder(baseState(["2", "G001"]));

    b.line("menu-start", 21, { choice: "2" });
    b.read();
    b.print("> 2");
    b.snap(
      "menu-start",
      21,
      "`s.next()` reads `2`; `choice` becomes 2.",
      "The menu is about to delete a record."
    );

    b.line("menu-start", 22);
    b.snap("menu-start", 22, "`switch` matches `case 2`.", "It will call `delete()`.");

    b.line("menu-start", 24);
    b.snap(
      "menu-start",
      24,
      "`case 2` calls `Menu.delete()`. Execution is about to enter it.",
      "The `start` frame stays below it."
    );

    b.frame("Menu", "delete", "menu-delete", 53, { this: "Menu@1" });
    b.print("[INFO] Delete a Student");
    b.snap("menu-delete", 53, "Inside `delete`, the heading is printed.", "Then it asks which ID to delete.");

    b.line("menu-delete", 55, { sid: '"G001"' });
    b.print("Enter Student ID>");
    b.read();
    b.print("> G001");
    b.snap(
      "menu-delete",
      55,
      "The prompt reads `G001` into `sid`.",
      "The store will search for this exact text."
    );

    b.line("menu-delete", 57);
    b.snap(
      "menu-delete",
      57,
      "`sm.delete(sid)` is called. Execution is about to enter the store.",
      "The return value will decide which message prints."
    );

    b.frame("StudentManager", "delete", "sm-delete", 40, {
      this: "StudentManager@2",
      sid: '"G001"',
      i: "0"
    });
    b.snap(
      "sm-delete",
      40,
      "Inside the store, slot 0 holds `G000`. Not equal, so the loop continues.",
      "The condition also checks for `null` before calling `sid()`."
    );

    b.line("sm-delete", 40, { i: "1" });
    b.snap(
      "sm-delete",
      40,
      "Slot 1 holds `G001`, which matches `sid`.",
      "The method found the record to delete."
    );

    b.line("sm-delete", 41);
    b.slot("Student[]@3", 1, null);
    b.snap(
      "sm-delete",
      41,
      "`student[1] = null` empties the slot. `Student@7` still exists in the heap, but the array no longer points to it.",
      "`null` means \"no reference\". Java's garbage collector may reclaim the object later."
    );

    b.line("sm-delete", 42);
    b.snap(
      "sm-delete",
      42,
      "`return true` tells the caller the delete succeeded.",
      "The `boolean` return value is used by the `if` in `Menu.delete`."
    );

    b.pop();
    b.line("menu-delete", 57);
    b.print("[INFO] Student G001 deleted.");
    b.snap(
      "menu-delete",
      57,
      "The `if` sees `true`, so it prints the success message.",
      "The hole at slot 1 is now available for the next `add`."
    );

    b.pop();
    b.line("menu-start", 19);
    MENU.forEach(function (line) {
      b.print(line);
    });
    b.snap(
      "menu-start",
      19,
      "`delete` returns. The menu loop repeats and prints the options again.",
      "The array still has ten slots; one of them is now `null`."
    );

    b.line("menu-start", 21);
    b.unset("choice");
    b.snap(
      "menu-start",
      21,
      "The program is waiting for the next choice.",
      "A later `add` will reuse slot 1, the first `null`."
    );

    return b.steps;
  }

  /* ---------------------------------------------------------------
     Scenario 5: array growth (simplified data)
     --------------------------------------------------------------- */

  function growthState() {
    return {
      heap: {
        "StudentManager@2": obj(
          "StudentManager@2",
          "StudentManager",
          { student: "Student[]@3" },
          { statics: { INITIAL_CAPACITY: "2 (demo)" } }
        ),
        "Student[]@3": arr("Student[]@3", ["Student@4", "Student@7"]),
        "Student@4": student("Student@4", "G000", "Jane", "Smith", "Address@5", "SOFT_DEV"),
        "Address@5": address("Address@5"),
        "Student@7": student("Student@7", "G001", "Joe", "Murphy", "Address@8", "DATA_ANA"),
        "Address@8": address("Address@8"),
        "Student@10": student("Student@10", "G002", "Anne", "Burke", "Address@11", "CHEM"),
        "Address@11": address("Address@11"),
        Course: courseCard()
      },
      stack: [
        {
          owner: "StudentManager",
          method: "add",
          section: "sm-add",
          line: 16,
          locals: { this: "StudentManager@2", s: "Student@10", i: "0" }
        }
      ],
      output: [],
      input: { tokens: [], pos: 0 }
    };
  }

  function buildGrowth() {
    var b = new Builder(growthState());

    b.snap(
      "sm-add",
      16,
      "The array has only two slots, and both are occupied. `add` is trying to store `Student@10`.",
      "This is a simplified demo: the real array starts at ten slots. The logic is unchanged."
    );

    b.line("sm-add", 16, { i: "1" });
    b.snap(
      "sm-add",
      16,
      "The loop advances to slot 1, which is also occupied.",
      "`add` only stops when it finds a `null`."
    );

    b.line("sm-add", 16, { i: "2" });
    b.snap(
      "sm-add",
      16,
      "`i` becomes 2. `2 < 2` is false, so the loop ends without finding a free slot.",
      "The array is full; `add` must make a bigger one."
    );

    b.line("sm-add", 23);
    b.snap(
      "sm-add",
      23,
      "`add` calls `getExpandedIndex()`. Execution is about to enter it.",
      "Its job is to create the bigger array and return the first free index."
    );

    b.frame("StudentManager", "getExpandedIndex", "sm-expand", 28, {
      this: "StudentManager@2"
    });
    b.alloc(arr("Student[]@11", new Array(4).fill(null)));
    b.line("sm-expand", 28, { temp: "Student[]@11" });
    b.snap(
      "sm-expand",
      28,
      "Inside `getExpandedIndex`, `new Student[student.length * 2]` creates `Student[]@11` with four slots, all `null`.",
      "The new array is twice the size of the old one.",
      { scrollTo: "Student[]@11" }
    );

    b.line("sm-expand", 30, { i: "0" });
    b.slot("Student[]@11", 0, "Student@4");
    b.snap(
      "sm-expand",
      30,
      "The copy loop starts. `temp[0] = student[0]` copies the first reference.",
      "Only the references are copied, not the Student objects.",
      { scrollTo: "Student[]@11" }
    );

    b.line("sm-expand", 30, { i: "1" });
    b.slot("Student[]@11", 1, "Student@7");
    b.snap(
      "sm-expand",
      30,
      "`temp[1] = student[1]` copies the second reference.",
      "The new array now points at the same two Students as the old array.",
      { scrollTo: "Student[]@11" }
    );

    b.line("sm-expand", 29, { i: "2" });
    b.snap(
      "sm-expand",
      29,
      "`i` becomes 2. `2 < 2` is false, so the copy loop ends.",
      "Every old element has been copied exactly once.",
      { scrollTo: "Student[]@11" }
    );

    b.line("sm-expand", 33, { index: "2" });
    b.snap(
      "sm-expand",
      33,
      "`index = student.length` records the first free position: 2.",
      "That is the old length, which is exactly the first new slot.",
      { scrollTo: "Student[]@11" }
    );

    b.line("sm-expand", 34);
    b.set("StudentManager@2", "student", "Student[]@11");
    b.state.heap["Student[]@3"].orphaned = true;
    b.snap(
      "sm-expand",
      34,
      "`student = temp` points the manager at the new array. The old array is now unreferenced.",
      "The Students are safe: the new array copied their references. The old array itself can be garbage-collected.",
      { scrollTo: "Student[]@3" }
    );

    b.line("sm-expand", 35);
    b.snap(
      "sm-expand",
      35,
      "`return index` sends 2 back to `add`.",
      "The caller will use it as the position for the new Student.",
      { scrollTo: "Student[]@11" }
    );

    b.pop();
    b.line("sm-add", 24, { index: "2" });
    b.slot("Student[]@11", 2, "Student@10");
    b.snap(
      "sm-add",
      24,
      "`student[2] = s` stores `Student@10` in the new array.",
      "The new Student is now in the store.",
      { scrollTo: "Student[]@11" }
    );

    b.line("sm-add", 25);
    b.snap(
      "sm-add",
      25,
      "`add` returns. The array is now four slots, with three filled.",
      "Growth is expensive but rare: it doubles only when the array is full.",
      { scrollTo: "Student[]@11" }
    );

    return b.steps;
  }

  window.SM_TRACES = {
    sections: SECTIONS,
    scenarios: [
      {
        id: "startup",
        title: "Startup",
        subtitle: "From `java Runner` to the menu, then quit.",
        badge: "Real line numbers",
        steps: buildStartup()
      },
      {
        id: "add",
        title: "Add",
        subtitle: "Option 1: three prompts, a new Student, and the first null slot.",
        badge: "Scaled data",
        steps: buildAdd()
      },
      {
        id: "find",
        title: "Find",
        subtitle: "Option 3: scan the array until the ID matches.",
        badge: "Scaled data",
        steps: buildFind()
      },
      {
        id: "delete",
        title: "Delete",
        subtitle: "Option 2: null out the matching slot.",
        badge: "Scaled data",
        steps: buildDelete()
      },
      {
        id: "growth",
        title: "Array full",
        subtitle: "Simplified: a full two-slot array doubles to four.",
        badge: "Simplified data",
        steps: buildGrowth()
      }
    ]
  };
})();
