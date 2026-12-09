/* Chapter 2: ASP.NET Core MVC basics. Source: chapter#2.pdf (pages 1-136).
   Code is copied from the slides. Only obvious typos were fixed. */
window.COURSE.chapters.push({
  id: 'ch2', label: 'Chapter 2',
  title: 'ASP.NET Core MVC: Razor, ViewBag, Forms, Inputs, Validation',
  blurb: 'MVC pattern, Razor syntax, ViewBag/ViewData, passing data, forms, every input type, dropdown, lists, validation, custom validation.',
  lessons: [
  /* ------------------------------------------------------------ */
  {
    id: 'c2l1', t: '.NET vs ASP.NET Core and the MVC pattern', src: 'Chapter 2, pages 2-5',
    body: [`
<p><b>.NET</b> is the base platform: the runtime, the C# language, libraries. You can build almost anything with it. <b>ASP.NET Core</b> is a framework built <b>on top of .NET</b> specifically for the <b>web</b>.</p>
<p><b>MVC</b> splits a web app into three parts:</p>
<div class="tbl"><table><thead><tr><th>Part</th><th>Responsibility</th><th>File example</th></tr></thead><tbody>
<tr><td><b>Model</b></td><td>The data and business rules. Defines the data structure (Student), contains validation rules, can talk to the database (Entity Framework Core).</td><td><code>Student.cs</code></td></tr>
<tr><td><b>View</b></td><td>The UI. Uses Razor syntax in <code>.cshtml</code> files, displays data received from the Controller, contains HTML/CSS/JS.</td><td><code>Index.cshtml</code></td></tr>
<tr><td><b>Controller</b></td><td>Handles incoming HTTP requests, gets or updates data through Models, then returns a View or another response.</td><td><code>StudentController.cs</code></td></tr>
</tbody></table></div>
<div class="note"><b>Easy way to remember:</b> Model = Data · View = Design / UI · Controller = Request handling and coordination.</div>
<div class="flow"><span class="bx">Browser<small>requests /Student/Index</small></span><span class="ar">→</span><span class="bx hi">Controller<small>handles request, prepares data</small></span><span class="ar">→</span><span class="bx">Model<small>data + rules</small></span><span class="ar">→</span><span class="bx">View<small>generates HTML</small></span><span class="ar">→</span><span class="bx">Browser<small>shows the page</small></span></div>
<h4>1. The Model</h4>`,
F('Models/Student.cs')`
public class Student
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Age { get; set; }
}`,
`<h4>2. The Controller</h4><p>The controller creates a <code>Student</code> object and passes it to the View with <code>return View(student);</code></p>`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;

public class StudentController : Controller
{
    public IActionResult Index()
    {
        var student = new Student
        {
            Id = 1,
            Name = "Ali",
            Age = 20
        };

        return View(student);
    }
}`,
`<h4>3. The View</h4><p><code>@model Student</code> at the top says what type this View receives. <code>@Model</code> (capital M) is the object itself.</p>`,
F('Views/Student/Index.cshtml')`
@model Student

<h1>Student Details</h1>

<p>Id: @Model.Id</p>
<p>Name: @Model.Name</p>
<p>Age: @Model.Age</p>`,
`<div class="trap"><b>Watch:</b> <code>@model</code> (small m) declares the type, one time, at the top. <code>@Model</code> (capital M) reads the data. Mixing them up is the most common mistake.</div>`],
    syntax: [
      ['public int Id { get; set; }', 'Auto-property in a Model. Write one line per column/field.'],
      ['public class StudentController : Controller', 'A controller class. Name ends with <b>Controller</b> and inherits <code>Controller</code>. Needs <code>using Microsoft.AspNetCore.Mvc;</code>'],
      ['public IActionResult Index()', 'An action method. The URL /Student/Index calls it.'],
      ['var student = new Student { Id = 1, Name = "Ali", Age = 20 };', 'Object initializer: create and fill an object in one statement. Commas between properties, semicolon after the closing brace.'],
      ['return View(student);', 'Send the object to the View with the same name as the action (Index.cshtml).'],
      ['@model Student', 'First line of the View: the type the View receives.'],
      ['@Model.Name', 'Print a property of the received object inside HTML.'],
    ],
    write: [
      { q: 'Write the <b>Student</b> model class with three auto-properties: <code>Id</code> (int), <code>Name</code> (string), <code>Age</code> (int).', a: F('Models/Student.cs')`
public class Student
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Age { get; set; }
}` },
      { q: 'Write <b>StudentController</b> (with the using line) whose <code>Index</code> action creates a student with Id = 1, Name = "Ali", Age = 20 and passes it to the View.', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;

public class StudentController : Controller
{
    public IActionResult Index()
    {
        var student = new Student
        {
            Id = 1,
            Name = "Ali",
            Age = 20
        };

        return View(student);
    }
}` },
      { q: 'Write the View <code>Views/Student/Index.cshtml</code> that receives one Student and shows the heading "Student Details" and three paragraphs: Id, Name, Age.', a: F('Views/Student/Index.cshtml')`
@model Student

<h1>Student Details</h1>

<p>Id: @Model.Id</p>
<p>Name: @Model.Name</p>
<p>Age: @Model.Age</p>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l2', t: 'MVC example: list of students + Details by id', src: 'Chapter 2, pages 6-8',
    body: [`
<p>A full mini app: the controller keeps a <b>static list</b> of students. <code>Index</code> shows them all. <code>Details(int id)</code> finds one student by id or returns <code>NotFound()</code>.</p>`,
F('Models/Student.cs')`
public class Student
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int Age { get; set; }
    public string Major { get; set; }
}`,
F('Controllers/StudentController.cs')`
public class StudentController : Controller
{
    private static List<Student> students = new List<Student>
    {
        new Student { Id=1, Name="Ahmad", Age=20, Major="CS" },
        new Student { Id=2, Name="Sara", Age=22, Major="IT" },
        new Student { Id=3, Name="Omar", Age=21, Major="SE" }
    };

    private Student FindStudentById(int id)
    {
        return students.FirstOrDefault(s => s.Id == id);
    }

    public IActionResult Index()
    {
        return View(students);
    }

    public IActionResult Details(int id)
    {
        var student = FindStudentById(id);
        if(student == null) return NotFound();
        return View(student);
    }
}`,
`<div class="ex"><b>FirstOrDefault</b>: a LINQ method. Returns the first element that matches the condition, or <code>null</code> if none. Safer than <code>First()</code> which throws an exception.<br><b>Lambda <code>s => s.Id == id</code></b>: <code>s</code> is each Student in the list. <code>=></code> means "such that". Returns true for the match.</div>
<p>The Index View receives a <b>list</b>, so its <code>@model</code> is <code>List&lt;Student&gt;</code> and it loops with <code>@foreach</code>. Each name is a link to <code>/Student/Details/@s.Id</code>.</p>`,
F('Views/Student/Index.cshtml')`
@model List<Student>

<h2>Students List</h2>

<table>
    <tr><th>Id</th><th>Name</th><th>Major</th></tr>
    @foreach(var s in Model)
    {
        <tr>
            <td>@s.Id</td>
            <td><a href="/Student/Details/@s.Id">@s.Name</a></td>
            <td>@s.Major</td>
        </tr>
    }
</table>`,
F('Views/Student/Details.cshtml')`
@model Student
<h2>Student Details</h2>
<p>Id: @Model.Id</p>
<p>Name: @Model.Name</p>
<p>Age: @Model.Age</p>
<p>Major: @Model.Major</p>`,
`<div class="note">Rule: the <code>@model</code> type at the top of the View must match the type passed from the controller. <code>View(students)</code> → <code>@model List&lt;Student&gt;</code>. <code>View(student)</code> → <code>@model Student</code>.</div>`],
    syntax: [
      ['private static List<Student> students = new List<Student> { new Student { ... }, ... };', 'A static in-memory list inside the controller (acts like a small database).'],
      ['students.FirstOrDefault(s => s.Id == id)', 'Find the first student with that id, or null.'],
      ['if(student == null) return NotFound();', 'Return HTTP 404 when nothing is found.'],
      ['@model List<Student>', 'View that receives a list.'],
      ['@foreach(var s in Model) { <tr>...</tr> }', 'Repeat HTML for every item. <code>Model</code> is the list.'],
      ['<a href="/Student/Details/@s.Id">@s.Name</a>', 'Link that puts the id in the URL.'],
    ],
    write: [
      { q: 'Write the full <b>StudentController</b> with: a private static list of 3 students (Ahmad 20 CS, Sara 22 IT, Omar 21 SE), a private helper <code>FindStudentById</code> using FirstOrDefault, an <code>Index</code> action returning the list, and a <code>Details(int id)</code> action that returns NotFound() when the student is null.', a: F('Controllers/StudentController.cs')`
public class StudentController : Controller
{
    private static List<Student> students = new List<Student>
    {
        new Student { Id=1, Name="Ahmad", Age=20, Major="CS" },
        new Student { Id=2, Name="Sara", Age=22, Major="IT" },
        new Student { Id=3, Name="Omar", Age=21, Major="SE" }
    };

    private Student FindStudentById(int id)
    {
        return students.FirstOrDefault(s => s.Id == id);
    }

    public IActionResult Index()
    {
        return View(students);
    }

    public IActionResult Details(int id)
    {
        var student = FindStudentById(id);
        if(student == null) return NotFound();
        return View(student);
    }
}` },
      { q: 'Write <code>Views/Student/Index.cshtml</code>: receives a list of students, heading "Students List", a table with header Id/Name/Major, and one row per student where the name is a link to <code>/Student/Details/{id}</code>.', a: F('Views/Student/Index.cshtml')`
@model List<Student>

<h2>Students List</h2>

<table>
    <tr><th>Id</th><th>Name</th><th>Major</th></tr>
    @foreach(var s in Model)
    {
        <tr>
            <td>@s.Id</td>
            <td><a href="/Student/Details/@s.Id">@s.Name</a></td>
            <td>@s.Major</td>
        </tr>
    }
</table>` },
      { q: 'Write <code>Views/Student/Details.cshtml</code> showing heading "Student Details" and Id, Name, Age, Major of one student.', a: F('Views/Student/Details.cshtml')`
@model Student
<h2>Student Details</h2>
<p>Id: @Model.Id</p>
<p>Name: @Model.Name</p>
<p>Age: @Model.Age</p>
<p>Major: @Model.Major</p>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l3', t: 'Razor basics: @, @{ }, variables, calculations', src: 'Chapter 2, pages 9-10',
    body: [`
<p><b>Razor</b> is a markup syntax that lets you write <b>C# inside HTML</b>. Razor files have the <code>.cshtml</code> extension. The <code>@</code> symbol tells Razor "this is C#".</p>
<div class="tbl"><table><thead><tr><th>Form</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>@name</code></td><td>Displays the value of a C# expression.</td></tr>
<tr><td><code>@{ ... }</code></td><td>A block of C# statements (declare variables, calculate). Nothing is printed by itself.</td></tr>
</tbody></table></div>`,
K`
<h1>Welcome</h1>

<p>Today is @DateTime.Now</p>

@{
    string name = "Ahmad";
    int age = 20;
}

<p>Name: @name</p>
<p>Age: @age</p>`,
`<h4>Variables of different types</h4>`,
K`
@{
    string name = "Sara";
    int age = 22;
    double grade = 91.5;
    bool passed = true;
}

<p>Name: @name</p>
<p>Age: @age</p>
<p>Grade: @grade</p>
<p>Passed: @passed</p>`,
`<p>Output: Name: Sara, Age: 22, Grade: 91.5, Passed: <b>True</b> (bool prints with a capital T).</p><h4>Calculations</h4>`,
K`
@{
    int price = 100;
    int quantity = 3;
    int total = price * quantity;
}

<p>Price: @price</p>
<p>Quantity: @quantity</p>
<p>Total: @total</p>`,
`<div class="note"><b>Remember:</b> declare variables inside <code>@{ }</code> and display them using <code>@variableName</code>. Statements inside <code>@{ }</code> end with <code>;</code>.</div>`],
    syntax: [
      ['@DateTime.Now', 'Print the current date and time.'],
      ['@{ string name = "Ahmad"; int age = 20; }', 'C# code block: declare variables. Each statement ends with ;'],
      ['<p>Name: @name</p>', 'Print a variable inside HTML.'],
      ['int total = price * quantity;', 'Calculate inside the code block, then print @total.'],
    ],
    write: [
      { q: 'Write a Razor page: heading "Welcome", a paragraph "Today is" + current date/time, a code block declaring <code>name = "Ahmad"</code> and <code>age = 20</code>, then two paragraphs printing them.', a: K`
<h1>Welcome</h1>

<p>Today is @DateTime.Now</p>

@{
    string name = "Ahmad";
    int age = 20;
}

<p>Name: @name</p>
<p>Age: @age</p>` },
      { q: 'Declare four variables in Razor: name "Sara" (string), age 22 (int), grade 91.5 (double), passed true (bool), and print each in a paragraph.', a: K`
@{
    string name = "Sara";
    int age = 22;
    double grade = 91.5;
    bool passed = true;
}

<p>Name: @name</p>
<p>Age: @age</p>
<p>Grade: @grade</p>
<p>Passed: @passed</p>` },
      { q: 'In Razor, declare price = 100 and quantity = 3, compute total, and print Price, Quantity and Total.', a: K`
@{
    int price = 100;
    int quantity = 3;
    int total = price * quantity;
}

<p>Price: @price</p>
<p>Quantity: @quantity</p>
<p>Total: @total</p>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l4', t: 'Razor if / else if / else and switch', src: 'Chapter 2, pages 10-13',
    body: [`
<p>In Razor you write <code>@if</code> directly in the HTML. Inside the braces you can put HTML tags.</p>`,
K`
@{
    int age = 20;
}

@if (age >= 18)
{
    <p>You are an adult.</p>
}`,
`<h4>if, else if, else</h4><p>Conditions are checked top to bottom. The first true one runs. mark = 75 → <b>Grade: C</b>.</p>`,
K`
@{
    int mark = 75;
}

@if (mark >= 90)
{
    <p>Grade: A</p>
}
else if (mark >= 80)
{
    <p>Grade: B</p>
}
else if (mark >= 70)
{
    <p>Grade: C</p>
}
else
{
    <p>Grade: Fail</p>
}`,
`<p>Note: <code>else</code> and <code>else if</code> do <b>not</b> need another <code>@</code>.</p>`,
K`
@{
    bool isLoggedIn = false;
}

@if (isLoggedIn)
{
    <h2>Welcome back!</h2>
}
else
{
    <h2>Please log in.</h2>
}`,
`<h4>switch</h4><p>Use <b>switch</b> when you compare one value against several specific values. Use <b>if</b> for ranges and complex conditions such as <code>age >= 18</code>. Here the switch is inside a <code>@{ }</code> block and sets a message that is printed after.</p>`,
K`
@{
    string grade = "B";
    string message;

    switch (grade)
    {
        case "A":
            message = "Excellent";
            break;

        case "B":
            message = "Very Good";
            break;

        case "C":
            message = "Good";
            break;

        default:
            message = "Keep practicing";
            break;
    }
}

<p>@message</p>`,
`<div class="note"><code>switch (grade)</code> checks the value · <code>case "B":</code> runs when the value is "B" · <code>break;</code> exits the switch · <code>default:</code> runs if no case matches. Output here: <b>Very Good</b>.</div>`],
    syntax: [
      ['@if (age >= 18) { <p>...</p> }', 'Razor if. The @ goes only before the first if.'],
      ['else if (mark >= 80) { ... }', 'Next condition. No @ before else.'],
      ['else { ... }', 'Runs when nothing above is true.'],
      ['switch (grade) { case "A": message = "Excellent"; break; ... default: ...; break; }', 'Pick one of many fixed values. Every case ends with break;'],
      ['string message;', 'Declare without a value, then assign it inside the switch.'],
    ],
    write: [
      { q: 'Write Razor code with <code>mark = 75</code> that prints Grade: A (>= 90), Grade: B (>= 80), Grade: C (>= 70), otherwise Grade: Fail.', a: K`
@{
    int mark = 75;
}

@if (mark >= 90)
{
    <p>Grade: A</p>
}
else if (mark >= 80)
{
    <p>Grade: B</p>
}
else if (mark >= 70)
{
    <p>Grade: C</p>
}
else
{
    <p>Grade: Fail</p>
}` },
      { q: 'Write Razor code with <code>bool isLoggedIn = false</code> that shows an h2 "Welcome back!" if logged in, else h2 "Please log in."', a: K`
@{
    bool isLoggedIn = false;
}

@if (isLoggedIn)
{
    <h2>Welcome back!</h2>
}
else
{
    <h2>Please log in.</h2>
}` },
      { q: 'Write the Razor <b>switch</b> example: grade = "B", cases "A" → Excellent, "B" → Very Good, "C" → Good, default → Keep practicing. Print the message in a paragraph.', a: K`
@{
    string grade = "B";
    string message;

    switch (grade)
    {
        case "A":
            message = "Excellent";
            break;

        case "B":
            message = "Very Good";
            break;

        case "C":
            message = "Good";
            break;

        default:
            message = "Keep practicing";
            break;
    }
}

<p>@message</p>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l5', t: 'Razor loops: foreach, for, while', src: 'Chapter 2, pages 13-15',
    body: [`
<div class="tbl"><table><thead><tr><th>Loop</th><th>Best use</th></tr></thead><tbody>
<tr><td><code>foreach</code></td><td>Reading every item in a list or array</td></tr>
<tr><td><code>for</code></td><td>Repeating with a counter</td></tr>
<tr><td><code>while</code></td><td>Repeating while a condition stays true</td></tr>
</tbody></table></div>
<h4>A. foreach</h4>`,
K`
@{
    string[] names = { "Ahmad", "Sara", "Omar" };
}

<h3>Students</h3>

<ul>
    @foreach (string name in names)
    {
        <li>@name</li>
    }
</ul>`,
`<p><code>names</code> is an array of strings. <code>foreach</code> takes each name one at a time and <code>&lt;li&gt;@name&lt;/li&gt;</code> creates a list item for each.</p><h4>B. for</h4>`,
K`
@for (int i = 1; i <= 5; i++)
{
    <p>Number: @i</p>
}`,
`<p>The three parts: <code>int i = 1</code> initialize the counter · <code>i &lt;= 5</code> continue while true · <code>i++</code> increase by one after each iteration. Output: Number: 1 ... Number: 5.</p><h4>C. while</h4>`,
K`
@{
    int i = 1;
}

@while (i <= 3)
{
    <p>Number: @i</p>
    i++;
}`,
`<div class="trap">Inside the while body, <code>i++;</code> is C#, so it needs the semicolon. If the condition never becomes false the loop runs forever.</div>`],
    syntax: [
      ['string[] names = { "Ahmad", "Sara", "Omar" };', 'Declare an array (inside @{ }).'],
      ['@foreach (string name in names) { <li>@name</li> }', 'Loop over every item.'],
      ['@for (int i = 1; i <= 5; i++) { <p>Number: @i</p> }', 'Counter loop: init; condition; step.'],
      ['@while (i <= 3) { <p>Number: @i</p> i++; }', 'Loop while true. You must change i inside.'],
    ],
    write: [
      { q: 'Declare an array names = Ahmad, Sara, Omar and print them as list items under an h3 "Students" using foreach.', a: K`
@{
    string[] names = { "Ahmad", "Sara", "Omar" };
}

<h3>Students</h3>

<ul>
    @foreach (string name in names)
    {
        <li>@name</li>
    }
</ul>` },
      { q: 'Use a Razor <b>for</b> loop to print "Number: 1" to "Number: 5" each in a paragraph.', a: K`
@for (int i = 1; i <= 5; i++)
{
    <p>Number: @i</p>
}` },
      { q: 'Use a Razor <b>while</b> loop to print "Number: 1" to "Number: 3" (declare i in a code block first).', a: K`
@{
    int i = 1;
}

@while (i <= 3)
{
    <p>Number: @i</p>
    i++;
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l6', t: 'Razor @functions and a complete Razor page', src: 'Chapter 2, pages 15-18',
    body: [`
<p>A <b>function</b> (method) is a reusable block of code. In a Razor view you can define helper methods inside <code>@functions { }</code> and call them with <code>@Name(...)</code>.</p>`,
K`
@functions {
    string SayHello(string name)
    {
        return "Hello, " + name;
    }
}

<p>@SayHello("Ahmad")</p>
<p>@SayHello("Sara")</p>`,
K`
@functions {
    int CalculateTotal(int price, int quantity)
    {
        return price * quantity;
    }
}

<p>Total: @CalculateTotal(10, 3)</p>`,
K`
@functions {
    string GetResult(int mark)
    {
        if (mark >= 50)
        {
            return "Pass";
        }

        return "Fail";
    }
}

<p>Result: @GetResult(75)</p>
<p>Result: @GetResult(35)</p>`,
`<div class="note">In a real project put business logic in a Model, service or Controller. The View should mainly display. These examples only show Razor syntax.</div>
<h4>Complete example: variables + loop + if in one View</h4>`,
F('Views/Student/Index.cshtml')`
@model List<StudentMvcApp.Models.Student>

@{
    string title = "Students List";
    int minimumAge = 21;
}

<h2>@title</h2>

<table border="1" cellpadding="8">
    <tr>
        <th>Id</th>
        <th>Name</th>
        <th>Age</th>
        <th>Major</th>
        <th>Status</th>
    </tr>

    @foreach (var s in Model)
    {
        <tr>
            <td>@s.Id</td>
            <td>@s.Name</td>
            <td>@s.Age</td>
            <td>@s.Major</td>
            <td>
                @if (s.Age >= minimumAge)
                {
                    <span>21 or older</span>
                }
                else
                {
                    <span>Under 21</span>
                }
            </td>
        </tr>
    }
</table>
<p>Total students: @Model.Count</p>`,
`<p>Notice: inside <code>@foreach</code> you can write <code>@if</code> again because you are back inside HTML (<code>&lt;td&gt;</code>). <code>@Model.Count</code> is the number of items in the list.</p>`],
    syntax: [
      ['@functions { string SayHello(string name) { return "Hello, " + name; } }', 'Define a helper method inside a View.'],
      ['<p>@SayHello("Ahmad")</p>', 'Call it and print the result.'],
      ['<p>Total: @CalculateTotal(10, 3)</p>', 'Call with two arguments.'],
      ['@model List<StudentMvcApp.Models.Student>', 'Full namespace name of the model type.'],
      ['@Model.Count', 'Number of items in the list.'],
    ],
    write: [
      { q: 'Write a <code>@functions</code> block with <code>SayHello(string name)</code> returning "Hello, " + name, then call it for Ahmad and Sara.', a: K`
@functions {
    string SayHello(string name)
    {
        return "Hello, " + name;
    }
}

<p>@SayHello("Ahmad")</p>
<p>@SayHello("Sara")</p>` },
      { q: 'Write a <code>@functions</code> block with <code>GetResult(int mark)</code> that returns "Pass" if mark >= 50 else "Fail". Print the result for 75 and 35.', a: K`
@functions {
    string GetResult(int mark)
    {
        if (mark >= 50)
        {
            return "Pass";
        }

        return "Fail";
    }
}

<p>Result: @GetResult(75)</p>
<p>Result: @GetResult(35)</p>` },
      { q: 'Write the complete <b>Index.cshtml</b>: model List of StudentMvcApp.Models.Student, variables title = "Students List" and minimumAge = 21, a bordered table (Id, Name, Age, Major, Status) where Status shows "21 or older" or "Under 21", and the total count at the bottom.', a: F('Views/Student/Index.cshtml')`
@model List<StudentMvcApp.Models.Student>

@{
    string title = "Students List";
    int minimumAge = 21;
}

<h2>@title</h2>

<table border="1" cellpadding="8">
    <tr>
        <th>Id</th>
        <th>Name</th>
        <th>Age</th>
        <th>Major</th>
        <th>Status</th>
    </tr>

    @foreach (var s in Model)
    {
        <tr>
            <td>@s.Id</td>
            <td>@s.Name</td>
            <td>@s.Age</td>
            <td>@s.Major</td>
            <td>
                @if (s.Age >= minimumAge)
                {
                    <span>21 or older</span>
                }
                else
                {
                    <span>Under 21</span>
                }
            </td>
        </tr>
    }
</table>
<p>Total students: @Model.Count</p>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l7', t: 'ViewBag and ViewData', src: 'Chapter 2, pages 19-27',
    body: [`
<p><b>ViewBag</b> and <b>ViewData</b> pass data from the <b>Controller</b> to the <b>View</b> without creating a model class.</p>
<div class="flow"><span class="bx hi">Controller<small>store values with ViewBag / ViewData</small></span><span class="ar">→</span><span class="bx">View (.cshtml)<small>read them and display</small></span></div>
<h4>ViewBag: single value</h4><p>ViewBag is a <b>dynamic object</b>: you invent property names without declaring them.</p>`,
F('Controllers/HomeController.cs')`
using Microsoft.AspNetCore.Mvc;

public class HomeController : Controller
{
    public IActionResult Index()
    {
        ViewBag.StudentName = "Ahmad";
        ViewBag.Mark = 95;

        return View();
    }
}`,
F('Views/Home/Index.cshtml')`
<h2>Student Information</h2>
<p>Name: @ViewBag.StudentName</p>
<p>Mark: @ViewBag.Mark</p>`,
`<h4>ViewData: single value</h4><p>ViewData is a <b>dictionary</b>: string keys, object values.</p>`,
K`
public IActionResult Index()
{
    ViewData["StudentName"] = "Ahmad";
    ViewData["Mark"] = 95;

    return View();
}`,
K`
<h2>Student Information</h2>

<p>Name: @ViewData["StudentName"]</p>
<p>Mark: @ViewData["Mark"]</p>`,
`<h4>A list with ViewBag</h4>`,
K`
public IActionResult Students()
{
    ViewBag.Students = new List<string>
    {
        "Ahmad",
        "Sara",
        "Omar",
        "Lina"
    };

    return View();
}`,
F('Views/Home/Students.cshtml')`
<h2>Student List</h2>

<ul>
    @foreach (string student in ViewBag.Students)
    {
        <li>@student</li>
    }
</ul>`,
`<h4>A list with ViewData (needs a cast)</h4><p>ViewData stores <code>object</code>, so you <b>cast</b> it back to the real type. The <code>!</code> tells the compiler "not null" (no runtime check).</p>`,
K`
public IActionResult Students()
{
    ViewData["Students"] = new List<string>
    {
        "Ahmad",
        "Sara",
        "Omar",
        "Lina"
    };

    return View();
}`,
F('Views/Home/Students.cshtml')`
<h2>Student List</h2>

@{
    var students = (List<string>)ViewData["Students"]!;
}

<ul>
    @foreach (string student in students)
    {
        <li>@student</li>
    }
</ul>`,
`<h4>A list of numbers</h4>`,
K`
public IActionResult Marks()
{
    ViewBag.Marks = new List<int> { 85, 90, 75, 98 };

    return View();
}`,
F('Views/Home/Marks.cshtml')`
<h2>Student Marks</h2>

<ul>
    @foreach (int mark in ViewBag.Marks)
    {
        <li>@mark</li>
    }
</ul>`,
`<p>With ViewData: <code>ViewData["Marks"] = new List&lt;int&gt; { 85, 90, 75, 98 };</code> and in the View <code>var marks = (List&lt;int&gt;)ViewData["Marks"]!;</code></p>
<div class="tbl"><table><thead><tr><th>Feature</th><th>ViewBag</th><th>ViewData</th></tr></thead><tbody>
<tr><td>Type</td><td>Dynamic object</td><td>Dictionary</td></tr>
<tr><td>Store</td><td><code>ViewBag.Name</code></td><td><code>ViewData["Name"]</code></td></tr>
<tr><td>Read</td><td><code>@ViewBag.Name</code></td><td><code>@ViewData["Name"]</code></td></tr>
<tr><td>Key required</td><td>No</td><td>Yes, a string key</td></tr>
<tr><td>Type conversion</td><td>Often implicit/dynamic</td><td>Often requires casting</td></tr>
<tr><td>Single values / lists</td><td>Yes / Yes</td><td>Yes / Yes</td></tr>
</tbody></table></div>`],
    syntax: [
      ['ViewBag.StudentName = "Ahmad";', 'Store a value in the controller (any property name).'],
      ['@ViewBag.StudentName', 'Read it in the View.'],
      ['ViewData["StudentName"] = "Ahmad";', 'Store with a string key.'],
      ['@ViewData["StudentName"]', 'Read it in the View.'],
      ['ViewBag.Students = new List<string> { "Ahmad", "Sara" };', 'Store a list.'],
      ['@foreach (string student in ViewBag.Students) { <li>@student</li> }', 'Loop a ViewBag list directly (no cast).'],
      ['var students = (List<string>)ViewData["Students"]!;', 'ViewData list must be cast back to its type inside @{ }.'],
      ['return View();', 'Return the View. ViewBag/ViewData travel with it.'],
    ],
    write: [
      { q: 'Write <b>HomeController</b> (with using) whose Index action stores StudentName = "Ahmad" and Mark = 95 in <b>ViewBag</b>, and the Index View that shows "Student Information", Name and Mark.', a: K`
using Microsoft.AspNetCore.Mvc;

public class HomeController : Controller
{
    public IActionResult Index()
    {
        ViewBag.StudentName = "Ahmad";
        ViewBag.Mark = 95;

        return View();
    }
}

<h2>Student Information</h2>
<p>Name: @ViewBag.StudentName</p>
<p>Mark: @ViewBag.Mark</p>` },
      { q: 'Same idea with <b>ViewData</b>: write the Index action that stores "StudentName" and "Mark", and the View that displays them.', a: K`
public IActionResult Index()
{
    ViewData["StudentName"] = "Ahmad";
    ViewData["Mark"] = 95;

    return View();
}

<h2>Student Information</h2>

<p>Name: @ViewData["StudentName"]</p>
<p>Mark: @ViewData["Mark"]</p>` },
      { q: 'Write a <code>Students()</code> action that stores a List&lt;string&gt; (Ahmad, Sara, Omar, Lina) in <b>ViewData["Students"]</b>, and the Students.cshtml View that casts it and prints each name in a list item.', a: K`
public IActionResult Students()
{
    ViewData["Students"] = new List<string>
    {
        "Ahmad",
        "Sara",
        "Omar",
        "Lina"
    };

    return View();
}

<h2>Student List</h2>

@{
    var students = (List<string>)ViewData["Students"]!;
}

<ul>
    @foreach (string student in students)
    {
        <li>@student</li>
    }
</ul>` },
      { q: 'Write a <code>Marks()</code> action storing a List&lt;int&gt; {85, 90, 75, 98} in <b>ViewBag.Marks</b>, and the Marks.cshtml View listing them under "Student Marks".', a: K`
public IActionResult Marks()
{
    ViewBag.Marks = new List<int> { 85, 90, 75, 98 };

    return View();
}

<h2>Student Marks</h2>

<ul>
    @foreach (int mark in ViewBag.Marks)
    {
        <li>@mark</li>
    }
</ul>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l8', t: 'Passing data between Views (ViewBag, query string, Model)', src: 'Chapter 2, pages 28-35',
    body: [`
<div class="tbl"><table><thead><tr><th>Method</th><th>Best use</th></tr></thead><tbody>
<tr><td>ViewBag</td><td>Controller action → the View it returns</td></tr>
<tr><td>ViewData</td><td>Same as ViewBag, with dictionary keys</td></tr>
<tr><td>Model / ViewModel</td><td>Structured data such as student details (recommended)</td></tr>
<tr><td>Query string / route parameters</td><td>Values through the URL</td></tr>
</tbody></table></div>
<h4>Method 1: ViewBag + a link</h4><p>Index only links to Details. The <b>Details action</b> creates the data. The data does not travel from Index.</p>`,
F('Controllers/HomeController.cs')`
using Microsoft.AspNetCore.Mvc;

public class HomeController : Controller
{
    public IActionResult Index()
    {
        return View();
    }

    public IActionResult Details()
    {
        ViewBag.StudentName = "Ahmad";
        ViewBag.Mark = 95;

        return View();
    }
}`,
F('Views/Home/Index.cshtml')`
<h2>Home Page</h2>

<p>Click below to view student details.</p>

<a asp-controller="Home"
   asp-action="Details">
    Show Student Details
</a>`,
F('Views/Home/Details.cshtml')`
<h2>Student Details</h2>

<p>Name: @ViewBag.StudentName</p>
<p>Mark: @ViewBag.Mark</p>

<a asp-controller="Home"
   asp-action="Index">
    Back to Home
</a>`,
`<h4>Method 3: Query string with asp-route-*</h4><p>Each <code>asp-route-xxx</code> adds a value named <code>xxx</code> to the URL. The action parameters with the <b>same names</b> receive them.</p>`,
K`
public IActionResult Details(string name, int mark)
{
    ViewBag.StudentName = name;
    ViewBag.Mark = mark;

    return View();
}`,
F('Views/Home/Index.cshtml')`
<a asp-controller="Home"
   asp-action="Details"
   asp-route-name="Ahmad"
   asp-route-mark="95">
    View Ahmad's Details
</a>`,
`<p>Generated URL: <code>/Home/Details?name=Ahmad&amp;mark=95</code>. Query-string values are visible in the URL: never use them for passwords.</p>
<h4>Method 4: Model (recommended)</h4>`,
F('Models/Student.cs')`
namespace YourProject.Models
{
    public class Student
    {
        public string Name { get; set; } = "";
        public int Mark { get; set; }
    }
}`,
F('Controllers/HomeController.cs')`
using Microsoft.AspNetCore.Mvc;
using YourProject.Models;

public class HomeController : Controller
{
    public IActionResult Index()
    {
        var student = new Student
        {
            Name = "Ahmad",
            Mark = 95
        };

        return View(student);
    }

    public IActionResult Details()
    {
        var student = new Student
        {
            Name = "Sara",
            Mark = 88
        };

        return View(student);
    }
}`,
F('Views/Home/Index.cshtml')`
@model YourProject.Models.Student

<h2>Student Information</h2>

<p>Name: @Model.Name</p>
<p>Mark: @Model.Mark</p>

<a asp-controller="Home"
   asp-action="Details">
    Open Details
</a>`,
F('Views/Home/Details.cshtml')`
@model YourProject.Models.Student
<h2>Student Details</h2>
<p>Name: @Model.Name</p>
<p>Mark: @Model.Mark</p>`,
`<div class="trap">Clicking "Open Details" does <b>not</b> move the Index student to Details. Details() creates a different object. To show the same student on both pages you must pass an identifier (id) in the URL.</div>`],
    syntax: [
      ['<a asp-controller="Home" asp-action="Details">Text</a>', 'Tag Helper link to HomeController.Details().'],
      ['asp-route-name="Ahmad" asp-route-mark="95"', 'Add values to the URL: ?name=Ahmad&mark=95'],
      ['public IActionResult Details(string name, int mark)', 'Parameters receive the URL values (names must match).'],
      ['public string Name { get; set; } = "";', 'Property with a default value (avoids null).'],
      ['@model YourProject.Models.Student', 'Strongly typed View.'],
    ],
    write: [
      { q: 'Write the <b>query string</b> version: a Details(string name, int mark) action that puts them in ViewBag, and a link in Index.cshtml to Home/Details passing name "Ahmad" and mark 95 using asp-route.', a: K`
public IActionResult Details(string name, int mark)
{
    ViewBag.StudentName = name;
    ViewBag.Mark = mark;

    return View();
}

<a asp-controller="Home"
   asp-action="Details"
   asp-route-name="Ahmad"
   asp-route-mark="95">
    View Ahmad's Details
</a>` },
      { q: 'Write the <b>Model</b> method: Student model (namespace YourProject.Models, Name with default "" and Mark), and HomeController with Index (Ahmad, 95) and Details (Sara, 88) each returning View(student).', a: K`
namespace YourProject.Models
{
    public class Student
    {
        public string Name { get; set; } = "";
        public int Mark { get; set; }
    }
}

using Microsoft.AspNetCore.Mvc;
using YourProject.Models;

public class HomeController : Controller
{
    public IActionResult Index()
    {
        var student = new Student
        {
            Name = "Ahmad",
            Mark = 95
        };

        return View(student);
    }

    public IActionResult Details()
    {
        var student = new Student
        {
            Name = "Sara",
            Mark = 88
        };

        return View(student);
    }
}` },
      { q: 'Write Index.cshtml for the Model method: model YourProject.Models.Student, heading "Student Information", Name, Mark, and a link "Open Details" to Home/Details.', a: K`
@model YourProject.Models.Student

<h2>Student Information</h2>

<p>Name: @Model.Name</p>
<p>Mark: @Model.Mark</p>

<a asp-controller="Home"
   asp-action="Details">
    Open Details
</a>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l9', t: 'Forms: asp-controller, asp-action, method (GET / POST)', src: 'Chapter 2, pages 36-46',
    body: [`
<p>A form lets the user send data to the server. General syntax:</p>`,
K`
<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <!-- Input fields go here-->

    <button type="submit">Submit</button>
</form>`,
`<div class="tbl"><table><thead><tr><th>Attribute</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>asp-controller</code></td><td>Which controller handles the request. Write <b>Student</b>, not StudentController.</td></tr>
<tr><td><code>asp-action</code></td><td>Which action method inside the controller.</td></tr>
<tr><td><code>method</code></td><td><code>get</code> or <code>post</code>: how the browser sends the data.</td></tr>
<tr><td><code>asp-route-*</code></td><td>Adds route values to the URL.</td></tr>
<tr><td><code>action</code></td><td>Plain HTML URL (instead of tag helpers).</td></tr>
</tbody></table></div>
<p>The Form Tag Helper generates <code>&lt;form action="/Student/Save" method="post"&gt;</code>.</p>
<h4>GET shows the form, POST receives it</h4>`,
K`
public class StudentController : Controller
{
    [HttpGet]
    public IActionResult Create()
    {
        return View();
    }
    [HttpPost]
    public IActionResult Create(string Name)
    {
        return Content("Student name: " + Name);
    }
}`,
`<h4>Complete example: Create shows the form, Save receives a Student object</h4>`,
F('Models/Student.cs')`
namespace MyMvcApp.Models
{
    public class Student
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int Age { get; set; }
        public string Major { get; set; }
    }
}`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using MyMvcApp.Models;

namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        // Displays the form
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        // Receives the submitted form
        [HttpPost]
        public IActionResult Save(Student student)
        {
            return Content(
                $"Name: {student.Name}, " +
                $"Age: {student.Age}, " +
                $"Major: {student.Major}"
            );
        }
    }
}`,
F('Views/Student/Create.cshtml')`
@model MyMvcApp.Models.Student

<h2>Create Student</h2>

<form asp-controller="Student"
      asp-action="Save"
      method="post">

    <label>Name:</label>
    <input type="text" name="Name" />
    <br /><br />

    <label>Age:</label>
    <input type="number" name="Age" />
    <br /><br />

    <label>Major:</label>
    <input type="text" name="Major" />
    <br /><br />

    <button type="submit">Save Student</button>

</form>`,
`<div class="flow"><span class="bx">GET /Student/Create</span><span class="ar">→</span><span class="bx">Create() returns the form</span><span class="ar">→</span><span class="bx">User clicks Save (POST)</span><span class="ar">→</span><span class="bx hi">Save(Student student)<small>name="Name" → student.Name</small></span></div>
<div class="note"><b>Model binding:</b> the input <code>name</code> must match the action parameter name or the model property name. That is how <code>name="Age"</code> fills <code>student.Age</code>.</div>
<h4>method="get": search</h4><p>GET puts the values in the URL: <code>/Student/Search?Name=Ahmad</code>. Use it for searches, filters, read-only operations.</p>`,
K`
<form asp-controller="Student" asp-action="Search" method="get">

    <input type="text" name="Name" placeholder="Student name" />

    <button type="submit">Search</button>

</form>
<h1>Result:@ViewBag.StudentName</h1>`,
K`
public class StudentController : Controller
{
    [HttpGet]
    public IActionResult Search(string Name)
    {
        ViewBag.StudentName = Name;
        return View();
    }
}`,
`<h4>method="post": create</h4><p>POST sends the fields in the <b>request body</b>, not the URL. POST is not automatically secure: use HTTPS.</p>`,
K`
<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <input type="text" name="Name" />
    <input type="number" name="Age" />

    <button type="submit">Save</button>

</form>`,
K`
[HttpGet]
public IActionResult Create()
{
    return View();
}

[HttpPost]
public IActionResult Create(string Name, int Age)
{
    return Content($"Name: {Name}, Age: {Age}");
}`],
    syntax: [
      ['<form asp-controller="Student" asp-action="Save" method="post">', 'Form that posts to StudentController.Save().'],
      ['<input type="text" name="Name" />', 'The name must match the parameter/property.'],
      ['<button type="submit">Save Student</button>', 'Sends the form.'],
      ['[HttpGet]', 'Action answers GET (display the form).'],
      ['[HttpPost]', 'Action answers POST (receive the form).'],
      ['public IActionResult Save(Student student)', 'Model binding fills the whole object.'],
      ['return Content("Student name: " + Name);', 'Return plain text instead of a View.'],
      ['$"Name: {student.Name}, "', 'C# interpolated string: $ before the quote, values in { }.'],
    ],
    write: [
      { q: 'Write the full <b>StudentController</b> (namespace MyMvcApp.Controllers, both usings) with a [HttpGet] Create() that shows the form, and a [HttpPost] Save(Student student) returning Content with Name, Age and Major.', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using MyMvcApp.Models;

namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        // Displays the form
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        // Receives the submitted form
        [HttpPost]
        public IActionResult Save(Student student)
        {
            return Content(
                $"Name: {student.Name}, " +
                $"Age: {student.Age}, " +
                $"Major: {student.Major}"
            );
        }
    }
}` },
      { q: 'Write <b>Create.cshtml</b>: model MyMvcApp.Models.Student, heading "Create Student", a POST form to Student/Save with labels and inputs for Name (text), Age (number), Major (text), and a "Save Student" submit button.', a: F('Views/Student/Create.cshtml')`
@model MyMvcApp.Models.Student

<h2>Create Student</h2>

<form asp-controller="Student"
      asp-action="Save"
      method="post">

    <label>Name:</label>
    <input type="text" name="Name" />
    <br /><br />

    <label>Age:</label>
    <input type="number" name="Age" />
    <br /><br />

    <label>Major:</label>
    <input type="text" name="Major" />
    <br /><br />

    <button type="submit">Save Student</button>

</form>` },
      { q: 'Write a <b>GET search form</b> to Student/Search with a text input Name (placeholder "Student name") and a Search button, plus the h1 that shows the result from ViewBag. Then the [HttpGet] Search(string Name) action.', a: K`
<form asp-controller="Student" asp-action="Search" method="get">

    <input type="text" name="Name" placeholder="Student name" />

    <button type="submit">Search</button>

</form>
<h1>Result:@ViewBag.StudentName</h1>

public class StudentController : Controller
{
    [HttpGet]
    public IActionResult Search(string Name)
    {
        ViewBag.StudentName = Name;
        return View();
    }
}` },
      { q: 'Write the two actions for a POST form with Name and Age: [HttpGet] Create() and [HttpPost] Create(string Name, int Age) returning Content "Name: ..., Age: ..." with string interpolation.', a: K`
[HttpGet]
public IActionResult Create()
{
    return View();
}

[HttpPost]
public IActionResult Create(string Name, int Age)
{
    return Content($"Name: {Name}, Age: {Age}");
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l10', t: 'asp-route-id: send data to another View', src: 'Chapter 2, pages 47-51 and 107-117',
    body: [`
<p><code>asp-route-id</code> adds a route value named <b>id</b> to the URL. It does not send data to a View directly: it puts the value in the URL, the <b>controller</b> receives it, then returns the View.</p>`,
F('Models/Student.cs')`
namespace MyApp.Models
{
    public class Student
    {
        public int Id { get; set; }

        public string Name { get; set; } = "";

        public int Age { get; set; }

        public string Major { get; set; } = "";
    }
}`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using MyApp.Models;
using System.Collections.Generic;
using System.Linq;

namespace MyApp.Controllers
{
    public class StudentController : Controller
    {
        private static List<Student> students = new List<Student>
        {
            new Student
            {
                Id = 1,
                Name = "Ahmad",
                Age = 20,
                Major = "Cyber Security"
            },
            new Student
            {
                Id = 2,
                Name = "Sara",
                Age = 21,
                Major = "Software Engineering"
            },
            new Student
            {
                Id = 5,
                Name = "Omar",
                Age = 22,
                Major = "Computer Science"
            }
        };

        // Displays the search form
        [HttpGet]
        public IActionResult Search()
        {
            return View();
        }

        // Receives the student ID from the form
        [HttpGet]
        public IActionResult Details(int id)
        {
            Student? student = students
                .FirstOrDefault(s => s.Id == id);

            if (student == null)
            {
                return Content("Student not found.");
            }

            return View(student);
        }
    }
}`,
F('Views/Student/Search.cshtml')`
@{
    ViewData["Title"] = "Search Student";
}

<h2>Search Student</h2>

<form asp-controller="Student"
      asp-action="Details"
      asp-route-id="5"
      method="get">

    <button type="submit">View Student 5</button>

</form>`,
`<p>Clicking the button goes to <code>/Student/Details/5</code> (or <code>/Student/Details?id=5</code>, depending on routing). Both bind <code>id = 5</code>.</p>`,
F('Views/Student/Details.cshtml')`
@model MyApp.Models.Student
<h2>Student Details</h2>
<p>Student ID: @Model.Id</p>
<p>Name: @Model.Name</p>
<p>Age: @Model.Age</p>
<p>Major: @Model.Major</p>
<a asp-controller="Student" asp-action="Search">
    Back to Search
</a>`,
`<h4>Example 2: the user types the id</h4><p>Remove <code>asp-route-id</code> and add an input with <code>name="id"</code>. URL: <code>/Student/Details?id=2</code>. Same Details action, no change.</p>`,
K`
<h2>Search Student</h2>
<form asp-controller="Student"
      asp-action="Details"
      method="get">
    <label for="id">Enter Student ID:</label>
    <input type="number"
           id="id"
           name="id" />
    <button type="submit">Search</button>
</form>`,
`<h4>Example 3: multiple route values</h4>`,
K`
<form asp-controller="Student"
      asp-action="Info"
      method="get"
      asp-route-id="5"
      asp-route-name="Omar">
    <button type="submit">Show Student Info</button>
</form>`,
K`
public IActionResult Info(int id, string name)
{
    return Content(
        "Student ID: " + id +
        ", Student Name: " + name
    );
}`,
`<p>URL: <code>/Student/Info?id=5&amp;name=Omar</code>.</p>
<div class="trap"><b>asp-route vs asp-route-id:</b> <code>asp-route="studentDetails"</code> (no suffix) uses a <b>named route</b> defined in your app. <code>asp-route-id="5"</code> passes a value named id. To pass a student id, use <b>asp-route-id</b>.</div>`],
    syntax: [
      ['asp-route-id="5"', 'Add route value id=5 → /Student/Details/5'],
      ['asp-route-name="Omar"', 'Add a value called name.'],
      ['<input type="number" id="id" name="id" />', 'Let the user type the id (GET → ?id=2).'],
      ['Student? student = students.FirstOrDefault(s => s.Id == id);', 'Nullable Student (the ?), may be null.'],
      ['return Content("Student not found.");', 'Text response when missing.'],
      ['@{ ViewData["Title"] = "Search Student"; }', 'Set the page title.'],
      ['asp-route="studentDetails"', 'Uses a named route (different thing!).'],
    ],
    write: [
      { q: 'Write <b>Search.cshtml</b> with ViewData Title "Search Student", h2, and a GET form to Student/Details that sends the fixed id 5 with a button "View Student 5".', a: F('Views/Student/Search.cshtml')`
@{
    ViewData["Title"] = "Search Student";
}

<h2>Search Student</h2>

<form asp-controller="Student"
      asp-action="Details"
      asp-route-id="5"
      method="get">

    <button type="submit">View Student 5</button>

</form>` },
      { q: 'Write the [HttpGet] <b>Details(int id)</b> action that finds the student with FirstOrDefault (nullable Student?), returns Content("Student not found.") if null, otherwise View(student).', a: K`
[HttpGet]
public IActionResult Details(int id)
{
    Student? student = students
        .FirstOrDefault(s => s.Id == id);

    if (student == null)
    {
        return Content("Student not found.");
    }

    return View(student);
}` },
      { q: 'Write a GET form to Student/Details where the <b>user enters</b> the id: label "Enter Student ID:", number input with id and name "id", Search button.', a: K`
<h2>Search Student</h2>
<form asp-controller="Student"
      asp-action="Details"
      method="get">
    <label for="id">Enter Student ID:</label>
    <input type="number"
           id="id"
           name="id" />
    <button type="submit">Search</button>
</form>` },
      { q: 'Write a GET form to Student/Info that sends id 5 and name "Omar" as route values, and the Info(int id, string name) action returning Content "Student ID: 5, Student Name: Omar".', a: K`
<form asp-controller="Student"
      asp-action="Info"
      method="get"
      asp-route-id="5"
      asp-route-name="Omar">
    <button type="submit">Show Student Info</button>
</form>

public IActionResult Info(int id, string name)
{
    return Content(
        "Student ID: " + id +
        ", Student Name: " + name
    );
}` },
      { q: 'Write <b>Details.cshtml</b> (model MyApp.Models.Student) showing Student ID, Name, Age, Major and a link back to Student/Search.', a: F('Views/Student/Details.cshtml')`
@model MyApp.Models.Student
<h2>Student Details</h2>
<p>Student ID: @Model.Id</p>
<p>Name: @Model.Name</p>
<p>Age: @Model.Age</p>
<p>Major: @Model.Major</p>
<a asp-controller="Student" asp-action="Search">
    Back to Search
</a>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l11', t: 'HTML input tags 1: text, password, email, number, tel, url', src: 'Chapter 2, pages 52-72',
    body: [`
<p>The <code>&lt;input&gt;</code> tag lets users enter data. The most important attribute for MVC is <b>name</b>: the model binder uses it to find the value.</p>
<div class="tbl"><table><thead><tr><th>Attribute</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>type="text"</code></td><td>Kind of control</td></tr>
<tr><td><code>id="Name"</code></td><td>Identifies the element in HTML (labels, JavaScript)</td></tr>
<tr><td><code>name="Name"</code></td><td>Key of the submitted value, used by MVC model binding</td></tr>
<tr><td><code>value="Ahmad"</code></td><td>Initial value</td></tr>
<tr><td><code>placeholder</code></td><td>Hint when empty</td></tr>
<tr><td><code>class="form-control"</code></td><td>CSS class (Bootstrap)</td></tr>
<tr><td><code>required</code></td><td>Browser requires a value</td></tr>
<tr><td><code>disabled</code></td><td>Disabled, value is <b>not</b> submitted</td></tr>
<tr><td><code>readonly</code></td><td>Cannot edit, value <b>is</b> submitted</td></tr>
<tr><td><code>maxlength / minlength</code></td><td>Character limits (text inputs)</td></tr>
<tr><td><code>min / max / step</code></td><td>Numeric and date limits</td></tr>
<tr><td><code>autocomplete="off"</code>, <code>autofocus</code></td><td>Autofill hint, focus on load</td></tr>
</tbody></table></div>
<p>Every input type in the slides follows the <b>same 3-part pattern</b>. Learn the pattern once:</p>
<div class="flow"><span class="bx">Model<small>one property</small></span><span class="ar">+</span><span class="bx">Controller<small>XForm() shows view · [HttpPost] SaveX(type X) returns Content</small></span><span class="ar">+</span><span class="bx hi">View<small>form asp-action="SaveX" + one input</small></span></div>
<h4>type="text"</h4>`,
K`
<input type="text"
       id="Name"
       name="Name"
       value="Ahmad"
       placeholder="Enter student name"
       maxlength="50"
       minlength="2"
       size="30"
       autocomplete="name"
       class="form-control" />`,
F('Model + Controller')`
public class Student
{
    public string? Name { get; set; }
}

public IActionResult NameForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveName(string Name)
{
    return Content("Student name: " + Name);
}`,
F('Views/Student/NameForm.cshtml')`
<h2>Enter Student Name</h2>

<form asp-controller="Student"
      asp-action="SaveName"
      method="post">

    <label for="Name">Student Name</label>

    <input type="text"
           id="Name"
           name="Name"
           placeholder="Enter your name"
           maxlength="50" />

    <button type="submit">Save Name</button>
</form>`,
`<h4>type="password"</h4><p>Masks characters. Masking is <b>not</b> encryption. Never return the password back.</p>`,
K`
<input type="password"
       id="Password"
       name="Password"
       placeholder="Enter password"
       minlength="8"
       maxlength="64"
       autocomplete="new-password" />`,
F('Model + Controller')`
public class Account
{
    public string? Password { get; set; }
}

public IActionResult PasswordForm()
{
    return View();
}

[HttpPost]
public IActionResult CheckPassword(string Password)
{
    return Content("Password received.");
}`,
F('Views/Student/PasswordForm.cshtml')`
<h2>Password Example</h2>

<form asp-controller="Student"
      asp-action="CheckPassword"
      method="post">

    <label for="Password">Password</label>

    <input type="password"
           id="Password"
           name="Password"
           placeholder="Enter password" />

    <button type="submit">Submit</button>
</form>`,
`<h4>type="email"</h4><p><code>multiple</code> allows several comma-separated emails. The browser checks the format but not that the address exists.</p>`,
K`
<input type="email"
       id="Email"
       name="Email"
       value=""
       placeholder="student@example.com"
       maxlength="100"
       autocomplete="email"
       multiple />`,
F('Model + Controller + View')`
public class EmailForm
{
    public string? Email { get; set; }
}

public IActionResult EmailForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveEmail(string Email)
{
    return Content("Email received: " + Email);
}

<h2>Email Example</h2>
<form asp-controller="Student"
      asp-action="SaveEmail"
      method="post">
    <label for="Email">Email Address</label>
    <input type="email"
           id="Email"
           name="Email"
           placeholder="student@example.com" />
    <button type="submit">Submit</button>
</form>`,
`<h4>type="number"</h4><p><code>min</code>, <code>max</code>, <code>step</code>. For decimals use <code>step="0.1"</code> or <code>step="any"</code>. Not good for phone numbers (leading zeros). Browser min/max are not a replacement for server checks.</p>`,
K`
<input type="number"
       id="Age"
       name="Age"
       min="16"
       max="100"
       step="1"
       value="20"
       placeholder="Enter age" />`,
F('Model + Controller + View')`
public class AgeForm
{
    public int Age { get; set; }
}

public IActionResult AgeForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveAge(int Age)
{
    return Content("Age received: " + Age);
}

<h2>Age Example</h2>

<form asp-controller="Student"
      asp-action="SaveAge"
      method="post">

    <label for="Age">Age</label>

    <input type="number"
           id="Age"
           name="Age"
           min="16"
           max="100"
           step="1" />

    <button type="submit">Save Age</button>
</form>`,
`<h4>type="tel"</h4><p>Unlike number, <b>tel keeps leading zeros and the + sign</b>. <code>pattern</code> can force a format. It does not verify the number.</p>`,
K`
<input type="tel"
       id="Phone"
       name="Phone"
       placeholder="+962 7X XXX XXXX"
       autocomplete="tel"
       maxlength="20" />`,
F('Model + Controller + View')`
public class PhoneForm
{
    public string? Phone { get; set; }
}

public IActionResult PhoneForm()
{
    return View();
}
[HttpPost]
public IActionResult SavePhone(string Phone)
{
    return Content("Phone received: " + Phone);
}

<h2>Phone Example</h2>
<form asp-controller="Student"
      asp-action="SavePhone"
      method="post">
    <label for="Phone">Phone Number</label>
    <input type="tel"
           id="Phone"
           name="Phone"
           placeholder="+962 7X XXX XXXX" />
    <button type="submit">Save Phone</button>
</form>`,
`<h4>type="url"</h4>`,
K`
<input type="url"
       id="Website"
       name="Website"
       placeholder="https://example.com"
       maxlength="200"
       autocomplete="url" />`,
F('Model + Controller + View')`
public class WebsiteForm
{
    public string? Website { get; set; }
}

public IActionResult WebsiteForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveWebsite(string Website)
{
    return Content("Website received: " + Website);
}

<h2>Website Example</h2>
<form asp-controller="Student"
      asp-action="SaveWebsite"
      method="post">
    <label for="Website">Website</label>
    <input type="url"
           id="Website"
           name="Website"
           placeholder="https://example.com" />
    <button type="submit">Save Website</button>
</form>`],
    syntax: [
      ['<input type="text" id="Name" name="Name" placeholder="..." maxlength="50" />', 'Single-line text.'],
      ['<input type="password" ... minlength="8" autocomplete="new-password" />', 'Masked text. Never echo it back.'],
      ['<input type="email" ... multiple />', 'Email format check; multiple = many emails.'],
      ['<input type="number" ... min="16" max="100" step="1" />', 'Numbers with limits.'],
      ['<input type="tel" ... placeholder="+962 7X XXX XXXX" />', 'Phone: keeps 0 and +.'],
      ['<input type="url" ... placeholder="https://example.com" />', 'Website address.'],
      ['<label for="Name">Student Name</label>', 'for = the input id.'],
      ['public string? Name { get; set; }', 'Nullable string property (the ?).'],
      ['[HttpPost] public IActionResult SaveName(string Name) { return Content("Student name: " + Name); }', 'Receive one value by its name.'],
    ],
    write: [
      { q: 'Write the <b>type="text"</b> example input with ALL attributes: id/name "Name", value "Ahmad", placeholder "Enter student name", maxlength 50, minlength 2, size 30, autocomplete "name", class "form-control".', a: K`
<input type="text"
       id="Name"
       name="Name"
       value="Ahmad"
       placeholder="Enter student name"
       maxlength="50"
       minlength="2"
       size="30"
       autocomplete="name"
       class="form-control" />` },
      { q: 'Write the complete <b>text</b> MVC example: Student model with nullable Name, NameForm() action, [HttpPost] SaveName(string Name) returning "Student name: " + Name, and NameForm.cshtml (h2 "Enter Student Name", label, input with placeholder "Enter your name" maxlength 50, button "Save Name").', a: K`
public class Student
{
    public string? Name { get; set; }
}

public IActionResult NameForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveName(string Name)
{
    return Content("Student name: " + Name);
}

<h2>Enter Student Name</h2>

<form asp-controller="Student"
      asp-action="SaveName"
      method="post">

    <label for="Name">Student Name</label>

    <input type="text"
           id="Name"
           name="Name"
           placeholder="Enter your name"
           maxlength="50" />

    <button type="submit">Save Name</button>
</form>` },
      { q: 'Write the complete <b>password</b> example: Account model, PasswordForm() action, [HttpPost] CheckPassword(string Password) returning "Password received.", and the View (h2 "Password Example", label, password input with placeholder "Enter password", Submit button).', a: K`
public class Account
{
    public string? Password { get; set; }
}

public IActionResult PasswordForm()
{
    return View();
}

[HttpPost]
public IActionResult CheckPassword(string Password)
{
    return Content("Password received.");
}

<h2>Password Example</h2>

<form asp-controller="Student"
      asp-action="CheckPassword"
      method="post">

    <label for="Password">Password</label>

    <input type="password"
           id="Password"
           name="Password"
           placeholder="Enter password" />

    <button type="submit">Submit</button>
</form>` },
      { q: 'Write the complete <b>number</b> example: AgeForm model (int Age), AgeForm() action, [HttpPost] SaveAge(int Age) returning "Age received: " + Age, and the View with min 16, max 100, step 1 and button "Save Age".', a: K`
public class AgeForm
{
    public int Age { get; set; }
}

public IActionResult AgeForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveAge(int Age)
{
    return Content("Age received: " + Age);
}

<h2>Age Example</h2>

<form asp-controller="Student"
      asp-action="SaveAge"
      method="post">

    <label for="Age">Age</label>

    <input type="number"
           id="Age"
           name="Age"
           min="16"
           max="100"
           step="1" />

    <button type="submit">Save Age</button>
</form>` },
      { q: 'Write the complete <b>email</b> example (EmailForm model, EmailForm() action, SaveEmail action returning "Email received: " + Email, and the View with placeholder "student@example.com").', a: K`
public class EmailForm
{
    public string? Email { get; set; }
}

public IActionResult EmailForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveEmail(string Email)
{
    return Content("Email received: " + Email);
}

<h2>Email Example</h2>
<form asp-controller="Student"
      asp-action="SaveEmail"
      method="post">
    <label for="Email">Email Address</label>
    <input type="email"
           id="Email"
           name="Email"
           placeholder="student@example.com" />
    <button type="submit">Submit</button>
</form>` },
      { q: 'Write the complete <b>tel</b> example (PhoneForm model, PhoneForm() action, SavePhone action returning "Phone received: " + Phone, View with placeholder "+962 7X XXX XXXX" and button "Save Phone").', a: K`
public class PhoneForm
{
    public string? Phone { get; set; }
}

public IActionResult PhoneForm()
{
    return View();
}
[HttpPost]
public IActionResult SavePhone(string Phone)
{
    return Content("Phone received: " + Phone);
}

<h2>Phone Example</h2>
<form asp-controller="Student"
      asp-action="SavePhone"
      method="post">
    <label for="Phone">Phone Number</label>
    <input type="tel"
           id="Phone"
           name="Phone"
           placeholder="+962 7X XXX XXXX" />
    <button type="submit">Save Phone</button>
</form>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l12', t: 'HTML input tags 2: range, date, month, week, time, color', src: 'Chapter 2, pages 73-84',
    body: [`
<p>Same pattern as before. Pay attention to the <b>value formats</b>:</p>
<div class="tbl"><table><thead><tr><th>Type</th><th>Value format</th><th>C# type in slides</th></tr></thead><tbody>
<tr><td>range</td><td>number between min and max</td><td><code>int</code></td></tr>
<tr><td>date</td><td><code>YYYY-MM-DD</code> e.g. 2005-05-15</td><td><code>DateTime</code></td></tr>
<tr><td>month</td><td><code>YYYY-MM</code> e.g. 2026-10</td><td><code>string</code></td></tr>
<tr><td>week</td><td><code>YYYY-Www</code> e.g. 2026-W10</td><td><code>string</code></td></tr>
<tr><td>time</td><td><code>HH:mm</code> e.g. 10:30 · step in <b>seconds</b> (900 = 15 min)</td><td><code>string</code></td></tr>
<tr><td>color</td><td>hex e.g. #3366cc</td><td><code>string</code></td></tr>
</tbody></table></div>
<h4>type="range" (slider)</h4>`,
K`
<input type="range"
       id="Level"
       name="Level"
       min="1"
       max="5"
       step="1"
       value="3" />`,
F('Model + Controller + View')`
public class LevelForm
{
    public int Level { get; set; }
}

public IActionResult LevelForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveLevel(int Level)
{
    return Content("Selected level: " + Level);
}

<h2>Study Level</h2>

<form asp-controller="Student"
      asp-action="SaveLevel"
      method="post">

    <label for="Level">Choose level</label>

    <input type="range"
           id="Level"
           name="Level"
           min="1"
           max="5"
           step="1"
           value="3" />

    <button type="submit">Save Level</button>
</form>`,
`<p>A range does not show its number automatically; JavaScript can show it.</p><h4>type="date"</h4>`,
K`
<input type="date"
       id="BirthDate"
       name="BirthDate"
       min="2000-01-01"
       max="2010-12-31"
       value="2005-05-15" />`,
F('Model + Controller + View')`
public class BirthDateForm
{
    public DateTime BirthDate { get; set; }
}

public IActionResult BirthDateForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveBirthDate(DateTime BirthDate)
{
    return Content("Birth date: " +
                   BirthDate.ToString("yyyy-MM-dd"));
}

<h2>Birth Date</h2>
<form asp-controller="Student"
      asp-action="SaveBirthDate"
      method="post">
    <label for="BirthDate">Birth Date</label>
    <input type="date"
           id="BirthDate"
           name="BirthDate" />
    <button type="submit">Save Date</button>
</form>`,
`<h4>type="month"</h4>`,
K`
<input type="month"
       id="StartMonth"
       name="StartMonth"
       min="2026-01"
       max="2027-12"
       value="2026-10" />`,
F('Model + Controller + View')`
public class MonthForm
{
    public string? StartMonth { get; set; }
}

public IActionResult MonthForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveMonth(string StartMonth)
{
    return Content("Selected month: " + StartMonth);
}

<h2>Starting Month</h2>
<form asp-controller="Student"
      asp-action="SaveMonth"
      method="post">
    <label for="StartMonth">Month</label>
    <input type="month"
           id="StartMonth"
           name="StartMonth" />
    <button type="submit">Save Month</button>
</form>`,
`<h4>type="week"</h4>`,
K`
<input type="week"
       id="StartWeek"
       name="StartWeek"
       min="2026-W01"
       max="2026-W52"
       value="2026-W10" />`,
F('Model + Controller + View')`
public class WeekForm
{
    public string? StartWeek { get; set; }
}

public IActionResult WeekForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveWeek(string StartWeek)
{
    return Content("Selected week: " + StartWeek);
}

<h2>Starting Week</h2>
<form asp-controller="Student"
      asp-action="SaveWeek"
      method="post">
    <label for="StartWeek">Week</label>
    <input type="week"
           id="StartWeek"
           name="StartWeek" />
    <button type="submit">Save Week</button>
</form>`,
`<h4>type="time"</h4>`,
K`
<input type="time"
       id="MeetingTime"
       name="MeetingTime"
       min="09:00"
       max="17:00"
       step="900"
       value="10:30" />`,
F('Model + Controller + View')`
public class TimeForm
{
    public string? MeetingTime { get; set; }
}

public IActionResult TimeForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveTime(string MeetingTime)
{
    return Content("Meeting time: " + MeetingTime);
}

<h2>Meeting Time</h2>
<form asp-controller="Student"
      asp-action="SaveTime"
      method="post">
    <label for="MeetingTime">Time</label>
    <input type="time"
           id="MeetingTime"
           name="MeetingTime" />
    <button type="submit">Save Time</button>
</form>`,
`<h4>type="color"</h4>`,
K`
<input type="color"
       id="FavoriteColor"
       name="FavoriteColor"
       value="#3366cc" />`,
F('Model + Controller + View')`
public class ColorForm
{
    public string? FavoriteColor { get; set; }
}

public IActionResult ColorForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveColor(string FavoriteColor)
{
    return Content("Selected color: " + FavoriteColor);
}

<h2>Favorite Color</h2>
<form asp-controller="Student"
      asp-action="SaveColor"
      method="post">
    <label for="FavoriteColor">Choose a color</label>
    <input type="color"
           id="FavoriteColor"
           name="FavoriteColor"
           value="#3366cc" />
    <button type="submit">Save Color</button>
</form>`],
    syntax: [
      ['<input type="range" id="Level" name="Level" min="1" max="5" step="1" value="3" />', 'Slider.'],
      ['<input type="date" ... min="2000-01-01" max="2010-12-31" value="2005-05-15" />', 'Date picker, YYYY-MM-DD.'],
      ['BirthDate.ToString("yyyy-MM-dd")', 'Format a DateTime as text.'],
      ['<input type="month" ... min="2026-01" max="2027-12" value="2026-10" />', 'Month + year.'],
      ['<input type="week" ... min="2026-W01" max="2026-W52" value="2026-W10" />', 'Week of a year.'],
      ['<input type="time" ... min="09:00" max="17:00" step="900" value="10:30" />', 'Time; step in seconds.'],
      ['<input type="color" ... value="#3366cc" />', 'Color picker, hex value.'],
    ],
    write: [
      { q: 'Write the complete <b>range</b> example: LevelForm model, LevelForm() action, [HttpPost] SaveLevel(int Level) returning "Selected level: " + Level, and the View (h2 "Study Level", label "Choose level", slider 1-5 step 1 value 3, button "Save Level").', a: K`
public class LevelForm
{
    public int Level { get; set; }
}

public IActionResult LevelForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveLevel(int Level)
{
    return Content("Selected level: " + Level);
}

<h2>Study Level</h2>

<form asp-controller="Student"
      asp-action="SaveLevel"
      method="post">

    <label for="Level">Choose level</label>

    <input type="range"
           id="Level"
           name="Level"
           min="1"
           max="5"
           step="1"
           value="3" />

    <button type="submit">Save Level</button>
</form>` },
      { q: 'Write the complete <b>date</b> example: BirthDateForm model (DateTime), BirthDateForm() action, [HttpPost] SaveBirthDate(DateTime BirthDate) returning "Birth date: " + date formatted yyyy-MM-dd, and the View with button "Save Date".', a: K`
public class BirthDateForm
{
    public DateTime BirthDate { get; set; }
}

public IActionResult BirthDateForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveBirthDate(DateTime BirthDate)
{
    return Content("Birth date: " +
                   BirthDate.ToString("yyyy-MM-dd"));
}

<h2>Birth Date</h2>
<form asp-controller="Student"
      asp-action="SaveBirthDate"
      method="post">
    <label for="BirthDate">Birth Date</label>
    <input type="date"
           id="BirthDate"
           name="BirthDate" />
    <button type="submit">Save Date</button>
</form>` },
      { q: 'Write the <b>time</b> input example tag: id/name MeetingTime, min 09:00, max 17:00, step 900, value 10:30. Then the <b>week</b> input: id/name StartWeek, min 2026-W01, max 2026-W52, value 2026-W10.', a: K`
<input type="time"
       id="MeetingTime"
       name="MeetingTime"
       min="09:00"
       max="17:00"
       step="900"
       value="10:30" />

<input type="week"
       id="StartWeek"
       name="StartWeek"
       min="2026-W01"
       max="2026-W52"
       value="2026-W10" />` },
      { q: 'Write the complete <b>color</b> example: ColorForm model, ColorForm() action, [HttpPost] SaveColor returning "Selected color: " + FavoriteColor, View with label "Choose a color", value #3366cc, button "Save Color".', a: K`
public class ColorForm
{
    public string? FavoriteColor { get; set; }
}

public IActionResult ColorForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveColor(string FavoriteColor)
{
    return Content("Selected color: " + FavoriteColor);
}

<h2>Favorite Color</h2>
<form asp-controller="Student"
      asp-action="SaveColor"
      method="post">
    <label for="FavoriteColor">Choose a color</label>
    <input type="color"
           id="FavoriteColor"
           name="FavoriteColor"
           value="#3366cc" />
    <button type="submit">Save Color</button>
</form>` },
      { q: 'Write the complete <b>month</b> example: MonthForm model (string? StartMonth), MonthForm() action, SaveMonth action returning "Selected month: " + StartMonth, and the View with button "Save Month".', a: K`
public class MonthForm
{
    public string? StartMonth { get; set; }
}

public IActionResult MonthForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveMonth(string StartMonth)
{
    return Content("Selected month: " + StartMonth);
}

<h2>Starting Month</h2>
<form asp-controller="Student"
      asp-action="SaveMonth"
      method="post">
    <label for="StartMonth">Month</label>
    <input type="month"
           id="StartMonth"
           name="StartMonth" />
    <button type="submit">Save Month</button>
</form>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l13', t: 'HTML input tags 3: checkbox, radio, submit, button, reset, image', src: 'Chapter 2, pages 85-96',
    body: [`
<h4>type="checkbox"</h4><p>A yes/no choice. Use <code>value="true"</code>. An unchecked checkbox sends <b>nothing</b>; bound to a <code>bool</code> that becomes <b>false</b>. (The checkbox Tag Helper adds a hidden input for this; a hand-written HTML checkbox does not.)</p>`,
K`
<input type="checkbox"
       id="Subscribe"
       name="Subscribe"
       value="true" />`,
F('Model + Controller + View')`
public class SubscribeForm
{
    public bool Subscribe { get; set; }
}

public IActionResult SubscribeForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveSubscription(bool Subscribe)
{
    return Content("Subscribe: " + Subscribe);
}

<h2>Subscription</h2>
<form asp-controller="Student"
      asp-action="SaveSubscription"
      method="post">
    <input type="checkbox"
           id="Subscribe"
           name="Subscribe"
           value="true" />
    <label for="Subscribe">
        Subscribe to announcements
    </label>
    <button type="submit">Save</button>
</form>`,
`<h4>type="radio"</h4><p>Choose <b>one</b> from a group. Same <code>name</code> = same group. Different <code>value</code> and different <code>id</code>.</p>`,
F('Model + Controller + View')`
public class GenderForm
{
    public string? Gender { get; set; }
}

public IActionResult GenderForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveGender(string Gender)
{
    return Content("Selected gender: " + Gender);
}

<h2>Select an Option</h2>

<form asp-controller="Student"
      asp-action="SaveGender"
      method="post">

    <input type="radio"
           id="Male"
           name="Gender"
           value="Male" />

    <label for="Male">Male</label>

    <br />

    <input type="radio"
           id="Female"
           name="Gender"
           value="Female" />

    <label for="Female">Female</label>

    <br />

    <button type="submit">Save</button>
</form>`,
`<h4>type="submit", type="button", type="reset", type="image"</h4>
<div class="tbl"><table><thead><tr><th>Type</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>submit</code></td><td>Sends the form. <code>value</code> = button text. formaction / formmethod can override the form.</td></tr>
<tr><td><code>button</code></td><td>Does <b>not</b> submit. Used with JavaScript (<code>onclick</code>). Does not call a controller by itself.</td></tr>
<tr><td><code>reset</code></td><td>Restores the <b>original</b> values (not necessarily empty). Does not call an action.</td></tr>
<tr><td><code>image</code></td><td>An image that acts as a submit button. Needs <code>src</code> and <code>alt</code>.</td></tr>
</tbody></table></div>`,
F('submit example')`
public IActionResult RegisterForm()
{
    return View();
}

[HttpPost]
public IActionResult Register(string Name)
{
    return Content("Registered: " + Name);
}

<h2>Register Student</h2>

<form asp-controller="Student"
      asp-action="Register"
      method="post">

    <input type="text"
           id="Name"
           name="Name"
           placeholder="Student name" />

    <input type="submit"
           value="Register Student" />

</form>`,
F('button example')`
public IActionResult ButtonForm()
{
    return View();
}
[HttpPost]
public IActionResult SayHello()
{
    return Content("Hello from ASP.NET Core MVC!");
}

<h2>Button Example</h2>
<form asp-controller="Student"
      asp-action="SayHello"
      method="post">
    <input type="button"
           value="Ordinary Button"
           onclick="alert('This button does not submit the form.')" />
    <input type="submit"
           value="Call Controller" />
</form>`,
F('reset example')`
<h2>Reset Example</h2>
<form>
    <label for="Name">Name</label>
    <input type="text"
           id="Name"
           name="Name"
           value="Ahmad" />
    <br /><br />
    <label for="Age">Age</label>
    <input type="number"
           id="Age"
           name="Age"
           value="20" />
    <br /><br />
    <input type="reset" value="Clear Form" />
</form>`,
`<p>Clicking "Clear Form" restores <b>Ahmad</b> and <b>20</b>, because those are the original values.</p>`,
F('image example')`
public IActionResult ImageForm()
{
    return View();
}
[HttpPost]
public IActionResult ImageSubmit()
{
    return Content("Image button clicked!");
}

<h2>Image Submit Example</h2>
<form asp-controller="Student"
      asp-action="ImageSubmit"
      method="post">
    <input type="image"
           name="ImageSubmit"
           src="/images/submit.png"
           alt="Submit form"
           width="100"
           height="40" />
</form>`,
`<p>Put <code>submit.png</code> in <code>wwwroot/images</code>.</p>`],
    syntax: [
      ['<input type="checkbox" id="Subscribe" name="Subscribe" value="true" />', 'Yes/no. Unchecked sends nothing → bool false.'],
      ['public IActionResult SaveSubscription(bool Subscribe)', 'Receive a checkbox as bool.'],
      ['<input type="radio" id="Male" name="Gender" value="Male" />', 'Radio: same name for the group.'],
      ['<input type="submit" value="Register Student" />', 'Submit button; value is its text.'],
      ['<input type="button" value="..." onclick="alert(\'...\')" />', 'Does not submit, runs JS.'],
      ['<input type="reset" value="Clear Form" />', 'Back to original values.'],
      ['<input type="image" name="ImageSubmit" src="/images/submit.png" alt="Submit form" width="100" height="40" />', 'Image submit button.'],
    ],
    write: [
      { q: 'Write the complete <b>checkbox</b> example: SubscribeForm model (bool), SubscribeForm() action, [HttpPost] SaveSubscription(bool Subscribe) returning "Subscribe: " + Subscribe, and the View (h2 "Subscription", checkbox value true, label "Subscribe to announcements", Save button).', a: K`
public class SubscribeForm
{
    public bool Subscribe { get; set; }
}

public IActionResult SubscribeForm()
{
    return View();
}
[HttpPost]
public IActionResult SaveSubscription(bool Subscribe)
{
    return Content("Subscribe: " + Subscribe);
}

<h2>Subscription</h2>
<form asp-controller="Student"
      asp-action="SaveSubscription"
      method="post">
    <input type="checkbox"
           id="Subscribe"
           name="Subscribe"
           value="true" />
    <label for="Subscribe">
        Subscribe to announcements
    </label>
    <button type="submit">Save</button>
</form>` },
      { q: 'Write the complete <b>radio</b> example: GenderForm model, GenderForm() action, [HttpPost] SaveGender(string Gender) returning "Selected gender: " + Gender, and the View with Male and Female radios (labels) and a Save button.', a: K`
public class GenderForm
{
    public string? Gender { get; set; }
}

public IActionResult GenderForm()
{
    return View();
}

[HttpPost]
public IActionResult SaveGender(string Gender)
{
    return Content("Selected gender: " + Gender);
}

<h2>Select an Option</h2>

<form asp-controller="Student"
      asp-action="SaveGender"
      method="post">

    <input type="radio"
           id="Male"
           name="Gender"
           value="Male" />

    <label for="Male">Male</label>

    <br />

    <input type="radio"
           id="Female"
           name="Gender"
           value="Female" />

    <label for="Female">Female</label>

    <br />

    <button type="submit">Save</button>
</form>` },
      { q: 'Write the <b>submit</b> example: RegisterForm() action, [HttpPost] Register(string Name) returning "Registered: " + Name, and the View with a text input Name (placeholder "Student name") and an input type submit with value "Register Student".', a: K`
public IActionResult RegisterForm()
{
    return View();
}

[HttpPost]
public IActionResult Register(string Name)
{
    return Content("Registered: " + Name);
}

<h2>Register Student</h2>

<form asp-controller="Student"
      asp-action="Register"
      method="post">

    <input type="text"
           id="Name"
           name="Name"
           placeholder="Student name" />

    <input type="submit"
           value="Register Student" />

</form>` },
      { q: 'Write the <b>reset</b> example form: Name text input with value "Ahmad", Age number input with value 20, and a reset input "Clear Form".', a: K`
<h2>Reset Example</h2>
<form>
    <label for="Name">Name</label>
    <input type="text"
           id="Name"
           name="Name"
           value="Ahmad" />
    <br /><br />
    <label for="Age">Age</label>
    <input type="number"
           id="Age"
           name="Age"
           value="20" />
    <br /><br />
    <input type="reset" value="Clear Form" />
</form>` },
      { q: 'Write the <b>image submit</b> example: ImageForm() action, [HttpPost] ImageSubmit() returning "Image button clicked!", and the form with the image input (src /images/submit.png, alt "Submit form", 100x40).', a: K`
public IActionResult ImageForm()
{
    return View();
}
[HttpPost]
public IActionResult ImageSubmit()
{
    return Content("Image button clicked!");
}

<h2>Image Submit Example</h2>
<form asp-controller="Student"
      asp-action="ImageSubmit"
      method="post">
    <input type="image"
           name="ImageSubmit"
           src="/images/submit.png"
           alt="Submit form"
           width="100"
           height="40" />
</form>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l14', t: 'The full Student Registration project (all inputs together)', src: 'Chapter 2, pages 54-60',
    body: [`
<p>Project <b>InputTagsDemo</b>: one model with a property for every input, a controller with Index (form) and Result (received data), and two Views.</p>`,
F('Models/Student.cs')`
namespace InputTagsDemo.Models
{
    public class Student
    {
        public string? Name { get; set; }
        public string? Password { get; set; }
        public string? Email { get; set; }
        public int Age { get; set; }
        public string? Phone { get; set; }
        public string? Website { get; set; }
        public string? SearchText { get; set; }
        public int Level { get; set; }
        public DateTime BirthDate { get; set; }
        public string? FavoriteColor { get; set; }
        public string? Gender { get; set; }
        public bool Subscribe { get; set; }
        public string? HiddenCode { get; set; }
        public string? Country { get; set; }
        public string? StartMonth { get; set; }
        public string? StartWeek { get; set; }
        public string? MeetingTime { get; set; }
        public string? LocalDateTime { get; set; }
        public string? ProfilePhoto { get; set; }
    }
}`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using InputTagsDemo.Models;

namespace InputTagsDemo.Controllers
{
    public class StudentController : Controller
    {
        [HttpGet]
        public IActionResult Index()
        {
            return View(new Student());
        }

        [HttpPost]
        public IActionResult Result(Student student)
        {
            return View(student);
        }
    }
}`,
F('Views/Student/Index.cshtml')`
@model InputTagsDemo.Models.Student

<h1>Student Registration</h1>

<form asp-controller="Student"
      asp-action="Result"
      method="post">

    <h3>Text inputs</h3>

    <label>Name</label>
    <input type="text" name="Name"
           placeholder="Enter your name" />

    <br /><br />

    <label>Password</label>
    <input type="password" name="Password" />

    <br /><br />

    <label>Email</label>
    <input type="email" name="Email" />

    <br /><br />

    <label>Age</label>
    <input type="number" name="Age" min="16" max="100" />

    <br /><br />

    <label>Phone</label>
    <input type="tel" name="Phone" />

    <br /><br />

    <label>Website</label>
    <input type="url" name="Website" />

    <br /><br />

    <label>Search</label>
    <input type="search" name="SearchText" />

    <br /><br />

    <h3>Selection inputs</h3>

    <label>Study level</label>
    <input type="range" name="Level" min="1" max="5" />

    <br /><br />

    <label>Birth date</label>
    <input type="date" name="BirthDate" />

    <br /><br />

    <label>Favorite color</label>
    <input type="color" name="FavoriteColor" />

    <br /><br />

    <label>Gender</label>
    <input type="radio" name="Gender" value="Male" /> Male
    <input type="radio" name="Gender" value="Female" /> Female

    <br /><br />

    <label>Subscribe</label>
    <input type="checkbox" name="Subscribe" value="true" />

    <br /><br />

    <input type="hidden" name="HiddenCode"
           value="STU100" />

    <h3>Other inputs</h3>

    <label>Start month</label>
    <input type="month" name="StartMonth" />

    <br /><br />

    <label>Start week</label>
    <input type="week" name="StartWeek" />

    <br /><br />

    <label>Meeting time</label>
    <input type="time" name="MeetingTime" />

    <br /><br />

    <label>Local date and time</label>
    <input type="datetime-local" name="LocalDateTime" />

    <br /><br />

    <label>Profile photo</label>
    <input type="file" name="ProfilePhoto" />

    <br /><br />

    <button type="submit">Register</button>
    <button type="reset">Clear</button>
</form>`,
F('Views/Student/Result.cshtml')`
@model InputTagsDemo.Models.Student
<h1>Submitted Student Information</h1>
<p>Name: @Model.Name</p>
<p>Email: @Model.Email</p>
<p>Age: @Model.Age</p>
<p>Phone: @Model.Phone</p>
<p>Website: @Model.Website</p>
<p>Gender: @Model.Gender</p>
<p>Study Level: @Model.Level</p>
<p>Favorite Color: @Model.FavoriteColor</p>
<p>Birth Date: @Model.BirthDate</p>
<p>Subscribe: @Model.Subscribe</p>
<p>Hidden Code: @Model.HiddenCode</p>
<a asp-controller="Student" asp-action="Index">
    Back to Form
</a>`,
`<div class="note"><code>type="hidden"</code> sends a value the user does not see (STU100). <code>type="file"</code> is only a demo here: real upload needs extra code. Never display the password back.</div>`],
    syntax: [
      ['return View(new Student());', 'Give the form an empty model.'],
      ['public IActionResult Result(Student student) { return View(student); }', 'Receive everything, show it in Result.cshtml.'],
      ['<input type="hidden" name="HiddenCode" value="STU100" />', 'Invisible value sent with the form.'],
      ['<input type="search" name="SearchText" />', 'Search box.'],
      ['<input type="datetime-local" name="LocalDateTime" />', 'Date + time.'],
      ['<input type="file" name="ProfilePhoto" />', 'File chooser.'],
      ['<button type="reset">Clear</button>', 'Reset button as a button tag.'],
    ],
    write: [
      { q: 'Write the <b>StudentController</b> of InputTagsDemo (namespace, usings) with [HttpGet] Index returning View(new Student()) and [HttpPost] Result(Student student) returning View(student).', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using InputTagsDemo.Models;

namespace InputTagsDemo.Controllers
{
    public class StudentController : Controller
    {
        [HttpGet]
        public IActionResult Index()
        {
            return View(new Student());
        }

        [HttpPost]
        public IActionResult Result(Student student)
        {
            return View(student);
        }
    }
}` },
      { q: 'Write <b>Result.cshtml</b>: heading "Submitted Student Information" and paragraphs for Name, Email, Age, Phone, Website, Gender, Study Level, Favorite Color, Birth Date, Subscribe, Hidden Code, then a link "Back to Form" to Student/Index.', a: F('Views/Student/Result.cshtml')`
@model InputTagsDemo.Models.Student
<h1>Submitted Student Information</h1>
<p>Name: @Model.Name</p>
<p>Email: @Model.Email</p>
<p>Age: @Model.Age</p>
<p>Phone: @Model.Phone</p>
<p>Website: @Model.Website</p>
<p>Gender: @Model.Gender</p>
<p>Study Level: @Model.Level</p>
<p>Favorite Color: @Model.FavoriteColor</p>
<p>Birth Date: @Model.BirthDate</p>
<p>Subscribe: @Model.Subscribe</p>
<p>Hidden Code: @Model.HiddenCode</p>
<a asp-controller="Student" asp-action="Index">
    Back to Form
</a>` },
      { q: 'Write the "Selection inputs" part of the registration form: range Level (1-5), date BirthDate, color FavoriteColor, Gender radios Male/Female, Subscribe checkbox, and the hidden HiddenCode = STU100 (with labels and br tags).', a: K`
<h3>Selection inputs</h3>

<label>Study level</label>
<input type="range" name="Level" min="1" max="5" />

<br /><br />

<label>Birth date</label>
<input type="date" name="BirthDate" />

<br /><br />

<label>Favorite color</label>
<input type="color" name="FavoriteColor" />

<br /><br />

<label>Gender</label>
<input type="radio" name="Gender" value="Male" /> Male
<input type="radio" name="Gender" value="Female" /> Female

<br /><br />

<label>Subscribe</label>
<input type="checkbox" name="Subscribe" value="true" />

<br /><br />

<input type="hidden" name="HiddenCode"
       value="STU100" />` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l15', t: 'Drop Down List (SelectList + asp-items)', src: 'Chapter 2, pages 97-101',
    body: [`
<p>A dropdown lets the user pick <b>one</b> item. The controller builds the items with <code>SelectList</code> and sends them through <code>ViewBag</code>. The View uses <code>&lt;select asp-for asp-items&gt;</code>.</p>`,
F('Models/Student.cs')`
namespace MyMvcApp.Models
{
    public class Student
    {
        public string Name { get; set; }

        public string Major { get; set; }
    }
}`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using MyMvcApp.Models;

namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        // Display the form
        public IActionResult Create()
        {
            ViewBag.Majors = new SelectList(new[]
            {
                "Computer Science",
                "Cyber Security",
                "Software Engineering",
                "Data Science"
            });

            return View();
        }

        // Receive the submitted form
        [HttpPost]
        public IActionResult Create(Student student)
        {
            return Content(
                "Student Name: " + student.Name +
                "\nSelected Major: " + student.Major
            );
        }
    }
}`,
`<div class="trap"><code>SelectList</code> needs <code>using Microsoft.AspNetCore.Mvc.Rendering;</code>. Students forget this using line.</div>`,
F('Views/Student/Create.cshtml')`
@model MyMvcApp.Models.Student

@{
    ViewData["Title"] = "Register Student";
}

<h2>Register Student</h2>

<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <div>
        <label asp-for="Name">Student Name</label>
        <input type="text"
               asp-for="Name"
               placeholder="Enter student name" />
    </div>

    <br />

    <div>
        <label asp-for="Major">Choose Major</label>

        <select asp-for="Major"
                asp-items="ViewBag.Majors">
            <option value="">-- Select Major --</option>
        </select>
    </div>

    <br />

    <button type="submit">Submit</button>

</form>`,
`<div class="tbl"><table><thead><tr><th>Code</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>&lt;select&gt;</code></td><td>Creates the dropdown</td></tr>
<tr><td><code>asp-for="Major"</code></td><td>Connects it to the Major property (generates id and name)</td></tr>
<tr><td><code>asp-items="ViewBag.Majors"</code></td><td>Loads the list from the controller</td></tr>
<tr><td><code>&lt;option value=""&gt;</code></td><td>The first prompt, with an empty value</td></tr>
</tbody></table></div>
<p>Result: <code>Student Name: Ahmad</code> / <code>Selected Major: Cyber Security</code>.</p>`],
    syntax: [
      ['using Microsoft.AspNetCore.Mvc.Rendering;', 'Needed for SelectList.'],
      ['ViewBag.Majors = new SelectList(new[] { "Computer Science", "Cyber Security" });', 'Build the dropdown items.'],
      ['<label asp-for="Name">Student Name</label>', 'Label linked to a model property.'],
      ['<input type="text" asp-for="Name" />', 'Input bound to Name (generates id + name).'],
      ['<select asp-for="Major" asp-items="ViewBag.Majors"> <option value="">-- Select Major --</option> </select>', 'The dropdown.'],
    ],
    write: [
      { q: 'Write the full <b>StudentController</b> for the dropdown (3 usings, namespace): GET Create() fills ViewBag.Majors with a SelectList of Computer Science, Cyber Security, Software Engineering, Data Science; [HttpPost] Create(Student student) returns Content with name and "\\nSelected Major: ".', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using MyMvcApp.Models;

namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        // Display the form
        public IActionResult Create()
        {
            ViewBag.Majors = new SelectList(new[]
            {
                "Computer Science",
                "Cyber Security",
                "Software Engineering",
                "Data Science"
            });

            return View();
        }

        // Receive the submitted form
        [HttpPost]
        public IActionResult Create(Student student)
        {
            return Content(
                "Student Name: " + student.Name +
                "\nSelected Major: " + student.Major
            );
        }
    }
}` },
      { q: 'Write <b>Create.cshtml</b> for the dropdown: model, title "Register Student", POST form with Name (label + input using asp-for, placeholder "Enter student name"), Major dropdown with asp-items from ViewBag and the "-- Select Major --" option, Submit button.', a: F('Views/Student/Create.cshtml')`
@model MyMvcApp.Models.Student

@{
    ViewData["Title"] = "Register Student";
}

<h2>Register Student</h2>

<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <div>
        <label asp-for="Name">Student Name</label>
        <input type="text"
               asp-for="Name"
               placeholder="Enter student name" />
    </div>

    <br />

    <div>
        <label asp-for="Major">Choose Major</label>

        <select asp-for="Major"
                asp-items="ViewBag.Majors">
            <option value="">-- Select Major --</option>
        </select>
    </div>

    <br />

    <button type="submit">Submit</button>

</form>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l16', t: 'List: display a list of objects in a table', src: 'Chapter 2, pages 102-106',
    body: [`
<p><code>List&lt;Student&gt;</code> is a collection of many Student objects. The controller builds it and sends it with <code>return View(students);</code>. The View declares <code>@model List&lt;...&gt;</code> and loops with <code>@foreach</code>.</p>`,
F('Models/Student.cs')`
namespace MyMvcApp.Models
{
    public class Student
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public int Age { get; set; }

        public string Major { get; set; }
    }
}`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using MyMvcApp.Models;
using System.Collections.Generic;

namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        public IActionResult Index()
        {
            List<Student> students = new List<Student>
            {
                new Student
                {
                    Id = 1,
                    Name = "Ahmad",
                    Age = 20,
                    Major = "Cyber Security"
                },

                new Student
                {
                    Id = 2,
                    Name = "Sara",
                    Age = 21,
                    Major = "Software Engineering"
                },

                new Student
                {
                    Id = 3,
                    Name = "Omar",
                    Age = 22,
                    Major = "Computer Science"
                }
            };

            return View(students);
        }
    }
}`,
F('Views/Student/Index.cshtml')`
@model List<MyMvcApp.Models.Student>

<h2>Student List</h2>

<table border="1" cellpadding="10">
    <thead>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Major</th>
        </tr>
    </thead>

    <tbody>
        @foreach (var student in Model)
        {
            <tr>
                <td>@student.Id</td>
                <td>@student.Name</td>
                <td>@student.Age</td>
                <td>@student.Major</td>
            </tr>
        }
    </tbody>
</table>`,
`<div class="note"><code>Model</code> = the list from the controller · <code>student</code> = the current item in each iteration · <code>@student.Name</code> prints it.</div>`],
    syntax: [
      ['List<Student> students = new List<Student> { new Student { Id = 1, ... }, ... };', 'Build a list of objects.'],
      ['return View(students);', 'Send the list.'],
      ['@model List<MyMvcApp.Models.Student>', 'View receives the list.'],
      ['<thead> ... </thead> <tbody> @foreach (var student in Model) { <tr>...</tr> } </tbody>', 'Header once, one row per item.'],
    ],
    write: [
      { q: 'Write the <b>StudentController</b> (3 usings, namespace) whose Index builds a List&lt;Student&gt; of Ahmad (1, 20, Cyber Security), Sara (2, 21, Software Engineering), Omar (3, 22, Computer Science) and returns it.', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using MyMvcApp.Models;
using System.Collections.Generic;

namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        public IActionResult Index()
        {
            List<Student> students = new List<Student>
            {
                new Student
                {
                    Id = 1,
                    Name = "Ahmad",
                    Age = 20,
                    Major = "Cyber Security"
                },

                new Student
                {
                    Id = 2,
                    Name = "Sara",
                    Age = 21,
                    Major = "Software Engineering"
                },

                new Student
                {
                    Id = 3,
                    Name = "Omar",
                    Age = 22,
                    Major = "Computer Science"
                }
            };

            return View(students);
        }
    }
}` },
      { q: 'Write <b>Index.cshtml</b> that shows the list in a table (border 1, cellpadding 10) with thead (ID, Name, Age, Major) and tbody rows using foreach.', a: F('Views/Student/Index.cshtml')`
@model List<MyMvcApp.Models.Student>

<h2>Student List</h2>

<table border="1" cellpadding="10">
    <thead>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Major</th>
        </tr>
    </thead>

    <tbody>
        @foreach (var student in Model)
        {
            <tr>
                <td>@student.Id</td>
                <td>@student.Name</td>
                <td>@student.Age</td>
                <td>@student.Major</td>
            </tr>
        }
    </tbody>
</table>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l17', t: 'Validation: Data Annotations + ModelState.IsValid', src: 'Chapter 2, pages 118-130',
    body: [`
<p><b>Validation</b> = checking the user data is correct before accepting it.</p>
<div class="tbl"><table><thead><tr><th>Type</th><th>Where</th><th>Note</th></tr></thead><tbody>
<tr><td>Client-side</td><td>Browser, before sending</td><td>Fast feedback, fewer requests. <b>Can be bypassed</b> (disable JavaScript), so never enough alone.</td></tr>
<tr><td>Server-side</td><td>After the server receives the data</td><td>Controller checks <code>ModelState.IsValid</code>. <b>Essential.</b></td></tr>
</tbody></table></div>
<p><b>Data Annotation attributes</b> are written above model properties. They need <code>using System.ComponentModel.DataAnnotations;</code></p>`,
F('Models/Student.cs')`
using System;
using System.ComponentModel.DataAnnotations;

namespace MyMvcApp.Models
{
    public class Student
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Student name is required.")]
        [StringLength(50, MinimumLength = 3,
            ErrorMessage = "Name must be between 3 and 50 characters.")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Enter a valid email address.")]
        public string Email { get; set; } = string.Empty;

        [Range(18, 60,
            ErrorMessage = "Age must be between 18 and 60.")]
        public int Age { get; set; }

        [Range(0, 4,
            ErrorMessage = "GPA must be between 0 and 4.")]
        public double GPA { get; set; }

        [Required(ErrorMessage = "Password is required.")]
        [StringLength(20, MinimumLength = 8,
            ErrorMessage = "Password must be between 8 and 20 characters.")]
        public string Password { get; set; } = string.Empty;

        [Required(ErrorMessage = "Confirm password is required.")]
        [Compare(nameof(Password),
            ErrorMessage = "Passwords do not match.")]
        public string ConfirmPassword { get; set; } = string.Empty;
    }
}`,
`<div class="tbl"><table><thead><tr><th>Attribute</th><th>Rule</th></tr></thead><tbody>
<tr><td><code>[Required]</code></td><td>Field is mandatory</td></tr>
<tr><td><code>[StringLength(50, MinimumLength = 3)]</code></td><td>Length 3..50 (2 or 51 = invalid)</td></tr>
<tr><td><code>[EmailAddress]</code></td><td>Email format (does not check it exists)</td></tr>
<tr><td><code>[Range(18, 60)]</code></td><td>Number between 18 and 60 inclusive</td></tr>
<tr><td><code>[Compare(nameof(Password))]</code></td><td>Must equal the Password property</td></tr>
</tbody></table></div>`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using MyMvcApp.Models;
namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }
        [HttpPost]
        public IActionResult Create(Student student)
        {
            if (ModelState.IsValid)
            {
                // In a real application, save the student
                // to the database here.
                return Content(
                    "Student registered successfully!");
            }
            return View(student);
        }
    }
}`,
`<p>If validation fails, <code>return View(student);</code> shows the same form again <b>with the typed values and the error messages</b>.</p>`,
F('Views/Student/Create.cshtml')`
@model MyMvcApp.Models.Student

<h2>Student Registration</h2>

<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <div asp-validation-summary="All"
         class="text-danger"></div>

    <div>
        <label asp-for="Name"></label>
        <input asp-for="Name" />
        <span asp-validation-for="Name"
              class="text-danger"></span>
    </div>

    <div>
        <label asp-for="Email"></label>
        <input asp-for="Email" />
        <span asp-validation-for="Email"
              class="text-danger"></span>
    </div>

    <div>
        <label asp-for="Age"></label>
        <input asp-for="Age" type="number" />
        <span asp-validation-for="Age"
              class="text-danger"></span>
    </div>

    <div>
        <label asp-for="GPA"></label>
        <input asp-for="GPA" type="number"
               min="0" max="4" step="0.01" />
        <span asp-validation-for="GPA"
              class="text-danger"></span>
    </div>
    <div>
        <label asp-for="Password"></label>
        <input asp-for="Password" type="password" />
        <span asp-validation-for="Password"
              class="text-danger"></span>
    </div>
    <div>
        <label asp-for="ConfirmPassword"></label>
        <input asp-for="ConfirmPassword" type="password" />
        <span asp-validation-for="ConfirmPassword"
              class="text-danger"></span>
    </div>
    <button type="submit">Register</button>
</form>
@section Scripts {
    <partial name="_ValidationScriptsPartial" />
}`,
`<div class="tbl"><table><thead><tr><th>Tag Helper</th><th>Purpose</th></tr></thead><tbody>
<tr><td><code>asp-for="Name"</code></td><td>Connects the input/label to the model property</td></tr>
<tr><td><code>asp-validation-for="Name"</code></td><td>Shows the error for that property</td></tr>
<tr><td><code>asp-validation-summary="All"</code></td><td>Shows a summary of all errors</td></tr>
</tbody></table></div>
<p><b>Client-side scripts:</b> <code>_ValidationScriptsPartial.cshtml</code> (in Views/Shared) loads jQuery, jQuery Validation and jQuery Unobtrusive Validation. The layout must render the section:</p>`,
F('Views/Shared/_ValidationScriptsPartial.cshtml + _Layout.cshtml')`
<script src="~/lib/jquery/dist/jquery.min.js"></script>

<script src="~/lib/jquery-validation/dist/jquery.validate.min.js"></script>

<script src="~/lib/jquery-validation-unobtrusive/dist/jquery.validate.unobtrusive.min.js"></script>

@await RenderSectionAsync("Scripts", required: false)`,
`<div class="note">Without the scripts, server-side validation still works, but client validation does not. To test the server side alone: disable JavaScript and submit invalid data. <code>ModelState.IsValid</code> will be false.</div>`],
    syntax: [
      ['using System.ComponentModel.DataAnnotations;', 'Required for validation attributes.'],
      ['[Required(ErrorMessage = "Student name is required.")]', 'Mandatory field.'],
      ['[StringLength(50, MinimumLength = 3, ErrorMessage = "...")]', 'Max first, then MinimumLength =.'],
      ['[EmailAddress(ErrorMessage = "Enter a valid email address.")]', 'Email format.'],
      ['[Range(18, 60, ErrorMessage = "Age must be between 18 and 60.")]', 'Numeric range.'],
      ['[Compare(nameof(Password), ErrorMessage = "Passwords do not match.")]', 'Must equal another property.'],
      ['public string Name { get; set; } = string.Empty;', 'Default empty string.'],
      ['if (ModelState.IsValid) { ... } return View(student);', 'Server check; on failure show form again.'],
      ['<div asp-validation-summary="All" class="text-danger"></div>', 'All errors list.'],
      ['<span asp-validation-for="Name" class="text-danger"></span>', 'Error for one field.'],
      ['@section Scripts { <partial name="_ValidationScriptsPartial" /> }', 'Enable client validation.'],
      ['@await RenderSectionAsync("Scripts", required: false)', 'In _Layout, renders the section.'],
    ],
    write: [
      { q: 'Write the full validated <b>Student</b> model (usings + namespace MyMvcApp.Models): Id; Name (Required, StringLength 3-50); Email (Required, EmailAddress); Age (Range 18-60); GPA double (Range 0-4); Password (Required, StringLength 8-20); ConfirmPassword (Required, Compare Password). Use the exact error messages.', a: F('Models/Student.cs')`
using System;
using System.ComponentModel.DataAnnotations;

namespace MyMvcApp.Models
{
    public class Student
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Student name is required.")]
        [StringLength(50, MinimumLength = 3,
            ErrorMessage = "Name must be between 3 and 50 characters.")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Enter a valid email address.")]
        public string Email { get; set; } = string.Empty;

        [Range(18, 60,
            ErrorMessage = "Age must be between 18 and 60.")]
        public int Age { get; set; }

        [Range(0, 4,
            ErrorMessage = "GPA must be between 0 and 4.")]
        public double GPA { get; set; }

        [Required(ErrorMessage = "Password is required.")]
        [StringLength(20, MinimumLength = 8,
            ErrorMessage = "Password must be between 8 and 20 characters.")]
        public string Password { get; set; } = string.Empty;

        [Required(ErrorMessage = "Confirm password is required.")]
        [Compare(nameof(Password),
            ErrorMessage = "Passwords do not match.")]
        public string ConfirmPassword { get; set; } = string.Empty;
    }
}` },
      { q: 'Write the <b>StudentController</b> for validation: [HttpGet] Create() and [HttpPost] Create(Student student) that returns Content("Student registered successfully!") when ModelState is valid, else returns the View with the student.', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using MyMvcApp.Models;
namespace MyMvcApp.Controllers
{
    public class StudentController : Controller
    {
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }
        [HttpPost]
        public IActionResult Create(Student student)
        {
            if (ModelState.IsValid)
            {
                // In a real application, save the student
                // to the database here.
                return Content(
                    "Student registered successfully!");
            }
            return View(student);
        }
    }
}` },
      { q: 'Write the validated <b>Create.cshtml</b>: model, h2 "Student Registration", POST form with validation summary (All, text-danger), and for Name, Email, Age (number), GPA (number min 0 max 4 step 0.01), Password, ConfirmPassword: label asp-for + input asp-for + span asp-validation-for. Register button and the Scripts section with the validation partial.', a: F('Views/Student/Create.cshtml')`
@model MyMvcApp.Models.Student

<h2>Student Registration</h2>

<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <div asp-validation-summary="All"
         class="text-danger"></div>

    <div>
        <label asp-for="Name"></label>
        <input asp-for="Name" />
        <span asp-validation-for="Name"
              class="text-danger"></span>
    </div>

    <div>
        <label asp-for="Email"></label>
        <input asp-for="Email" />
        <span asp-validation-for="Email"
              class="text-danger"></span>
    </div>

    <div>
        <label asp-for="Age"></label>
        <input asp-for="Age" type="number" />
        <span asp-validation-for="Age"
              class="text-danger"></span>
    </div>

    <div>
        <label asp-for="GPA"></label>
        <input asp-for="GPA" type="number"
               min="0" max="4" step="0.01" />
        <span asp-validation-for="GPA"
              class="text-danger"></span>
    </div>
    <div>
        <label asp-for="Password"></label>
        <input asp-for="Password" type="password" />
        <span asp-validation-for="Password"
              class="text-danger"></span>
    </div>
    <div>
        <label asp-for="ConfirmPassword"></label>
        <input asp-for="ConfirmPassword" type="password" />
        <span asp-validation-for="ConfirmPassword"
              class="text-danger"></span>
    </div>
    <button type="submit">Register</button>
</form>
@section Scripts {
    <partial name="_ValidationScriptsPartial" />
}` },
      { q: 'Write the three &lt;script&gt; tags inside _ValidationScriptsPartial (jquery, jquery-validation, jquery-validation-unobtrusive) and the line in _Layout that renders the Scripts section.', a: K`
<script src="~/lib/jquery/dist/jquery.min.js"></script>

<script src="~/lib/jquery-validation/dist/jquery.validate.min.js"></script>

<script src="~/lib/jquery-validation-unobtrusive/dist/jquery.validate.unobtrusive.min.js"></script>

@await RenderSectionAsync("Scripts", required: false)` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c2l18', t: 'Custom validation attribute (NoNumbersAttribute)', src: 'Chapter 2, pages 131-136',
    body: [`
<p>When built-in attributes are not enough you write your own: a class that <b>inherits <code>ValidationAttribute</code></b> and <b>overrides <code>IsValid</code></b>. Example rule: the name must not contain numbers.</p>`,
F('Validation/NoNumbersAttribute.cs')`
using System.ComponentModel.DataAnnotations;

namespace YourProjectName.Validation
{
    public class NoNumbersAttribute : ValidationAttribute
    {
        public NoNumbersAttribute()
        {
            ErrorMessage = "The name must not contain numbers.";
        }

        public override bool IsValid(object? value)
        {
            if (value == null)
                return true;

            string name = value.ToString()!;

            foreach (char c in name)
            {
                if (char.IsDigit(c))
                    return false;
            }

            return true;
        }
    }
}`,
`<div class="tbl"><table><thead><tr><th>Part</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>ValidationAttribute</code></td><td>Base class for custom attributes</td></tr>
<tr><td>Constructor sets <code>ErrorMessage</code></td><td>The message shown on failure</td></tr>
<tr><td><code>IsValid(object? value)</code></td><td>ASP.NET calls it; value = what the user typed</td></tr>
<tr><td><code>char.IsDigit(c)</code></td><td>True if the character is a number</td></tr>
<tr><td><code>return false / true</code></td><td>Failed / passed</td></tr>
</tbody></table></div>
<p>Ahmad → valid · Ahmad Ali → valid · Ahmad123 → invalid · 123 → invalid. Null is allowed here; <code>[Required]</code> rejects empty separately.</p>`,
F('Models/Student.cs')`
using System.ComponentModel.DataAnnotations;
using YourProjectName.Validation;
namespace YourProjectName.Models
{
    public class Student
    {
        public int Id { get; set; }
        [Required(ErrorMessage = "Student name is required.")]
        [NoNumbersAttribute]
        public string Name { get; set; } = string.Empty;
        [Range(18, 60, ErrorMessage = "Age must be between 18 and 60.")]
        public int Age { get; set; }
    }
}`,
`<p>You can write <code>[NoNumbersAttribute]</code> or the short form <code>[NoNumbers]</code>.</p>`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
using YourProjectName.Models;

namespace YourProjectName.Controllers
{
    public class StudentController : Controller
    {
        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        public IActionResult Create(Student student)
        {
            if (ModelState.IsValid)
            {
                return Content(
                    $"Student saved successfully: {student.Name}, Age: {student.Age}"
                );
            }

            return View(student);
        }
    }
}`,
F('Views/Student/Create.cshtml')`
@model YourProjectName.Models.Student

<h2>Create Student</h2>

<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <div>
        <label asp-for="Name">Student Name</label>
        <input asp-for="Name" />
        <span asp-validation-for="Name"></span>
    </div>

    <br />

    <div>
        <label asp-for="Age">Student Age</label>
        <input asp-for="Age" type="number" />
        <span asp-validation-for="Age"></span>
    </div>

    <br />

    <button type="submit">Save Student</button>

</form>

@section Scripts {
    <partial name="_ValidationScriptsPartial" />
}`],
    syntax: [
      ['public class NoNumbersAttribute : ValidationAttribute', 'Custom attribute class (name ends with Attribute).'],
      ['public NoNumbersAttribute() { ErrorMessage = "..."; }', 'Constructor sets the message.'],
      ['public override bool IsValid(object? value)', 'The rule. Return true = valid.'],
      ['if (value == null) return true;', 'Let [Required] handle empty values.'],
      ['string name = value.ToString()!;', 'Convert to string.'],
      ['foreach (char c in name) { if (char.IsDigit(c)) return false; }', 'Reject digits.'],
      ['[NoNumbersAttribute]', 'Use it above the property (needs using YourProjectName.Validation;).'],
    ],
    write: [
      { q: 'Write the full <b>NoNumbersAttribute</b> class (using + namespace YourProjectName.Validation): constructor sets ErrorMessage "The name must not contain numbers.", IsValid returns true for null, false if any char is a digit, else true.', a: F('Validation/NoNumbersAttribute.cs')`
using System.ComponentModel.DataAnnotations;

namespace YourProjectName.Validation
{
    public class NoNumbersAttribute : ValidationAttribute
    {
        public NoNumbersAttribute()
        {
            ErrorMessage = "The name must not contain numbers.";
        }

        public override bool IsValid(object? value)
        {
            if (value == null)
                return true;

            string name = value.ToString()!;

            foreach (char c in name)
            {
                if (char.IsDigit(c))
                    return false;
            }

            return true;
        }
    }
}` },
      { q: 'Write the <b>Student</b> model that uses the custom attribute: Id, Name (Required + NoNumbers, default string.Empty), Age (Range 18-60). Include the two usings and namespace.', a: F('Models/Student.cs')`
using System.ComponentModel.DataAnnotations;
using YourProjectName.Validation;
namespace YourProjectName.Models
{
    public class Student
    {
        public int Id { get; set; }
        [Required(ErrorMessage = "Student name is required.")]
        [NoNumbersAttribute]
        public string Name { get; set; } = string.Empty;
        [Range(18, 60, ErrorMessage = "Age must be between 18 and 60.")]
        public int Age { get; set; }
    }
}` },
      { q: 'Write the controller POST action Create(Student student) for custom validation: if valid return Content($"Student saved successfully: {name}, Age: {age}") else return the View.', a: K`
[HttpPost]
public IActionResult Create(Student student)
{
    if (ModelState.IsValid)
    {
        return Content(
            $"Student saved successfully: {student.Name}, Age: {student.Age}"
        );
    }

    return View(student);
}` },
      { q: 'Write the <b>Create.cshtml</b> for custom validation: h2 "Create Student", form with Name (label "Student Name") and Age (label "Student Age", number) each with asp-validation-for span, "Save Student" button, and the Scripts section.', a: F('Views/Student/Create.cshtml')`
@model YourProjectName.Models.Student

<h2>Create Student</h2>

<form asp-controller="Student"
      asp-action="Create"
      method="post">

    <div>
        <label asp-for="Name">Student Name</label>
        <input asp-for="Name" />
        <span asp-validation-for="Name"></span>
    </div>

    <br />

    <div>
        <label asp-for="Age">Student Age</label>
        <input asp-for="Age" type="number" />
        <span asp-validation-for="Age"></span>
    </div>

    <br />

    <button type="submit">Save Student</button>

</form>

@section Scripts {
    <partial name="_ValidationScriptsPartial" />
}` },
    ]
  }
  ]
});
