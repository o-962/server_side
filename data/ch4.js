/* Chapter 4: Layouts, Sections, Partial Views. Source: chapter#4.pdf (pages 1-27). */
window.COURSE.chapters.push({
  id: 'ch4', label: 'Chapter 4',
  title: 'Layouts, Sections and Partial Views',
  blurb: '_Layout.cshtml, @RenderBody, @RenderSection, _ViewStart, @section, partial views and the 3 ways to render them.',
  lessons: [
  /* ------------------------------------------------------------ */
  {
    id: 'c4l1', t: 'What a Layout is + writing _Layout.cshtml', src: 'Chapter 4, pages 2-6',
    body: [`
<p>A <b>Layout</b> is a shared page template used by many views. All pages share the same header, navigation, footer, CSS and JavaScript. Without a layout you repeat the same HTML in every view, and changing the nav bar means editing 10 files.</p>
<p>The default layout file: <code>Views/Shared/_Layout.cshtml</code>.</p>`,
F('Views/Shared/_Layout.cshtml')`
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <title>@ViewData["Title"] - My University</title>

    <link rel="stylesheet"
          href="~/lib/bootstrap/dist/css/bootstrap.min.css" />

    @RenderSection("Styles", required: false)
</head>

<body>

    <!-- Header -->
    <header class="bg-primary text-white p-3">
        <h2>My University</h2>
    </header>

    <!-- Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container">
            <a class="navbar-brand" asp-controller="Home"
               asp-action="Index">Home</a>

            <a class="nav-link text-white"
               asp-controller="Students"
               asp-action="Index">Students</a>

            <a class="nav-link text-white"
               asp-controller="Home"
               asp-action="About">About</a>
        </div>
    </nav>

    <!-- Main Content -->
    <main class="container mt-4">

        @RenderBody()

    </main>

    <!-- Footer -->
    <footer class="bg-dark text-white text-center p-3 mt-5">
        Copyright © 2026 My University
    </footer>

    <!-- Scripts -->
    <script src="~/lib/jquery/dist/jquery.min.js"></script>

    <script src="~/lib/bootstrap/dist/js/bootstrap.bundle.min.js"></script>

    @RenderSection("Scripts", required: false)
</body>
</html>`,
`<div class="tbl"><table><thead><tr><th>Part</th><th>Job</th></tr></thead><tbody>
<tr><td><code>@RenderBody()</code></td><td><b>Most important.</b> Where the current View's content is inserted. Exactly one per layout.</td></tr>
<tr><td><code>@RenderSection("Name", required: false)</code></td><td>An optional (or required) area where a View can add extra content (CSS, JS).</td></tr>
<tr><td><code>@ViewData["Title"]</code></td><td>Each View sets its own title.</td></tr>
</tbody></table></div>`,
K`
@{
    ViewData["Title"] = "Students";
}`,
`<p>The browser title becomes <b>Students - My University</b>.</p>`],
    syntax: [
      ['<title>@ViewData["Title"] - My University</title>', 'Title from each View.'],
      ['@RenderBody()', 'Where the View content goes.'],
      ['@RenderSection("Styles", required: false)', 'Optional CSS area in <head>.'],
      ['@RenderSection("Scripts", required: false)', 'Optional JS area before </body>.'],
      ['<link rel="stylesheet" href="~/lib/bootstrap/dist/css/bootstrap.min.css" />', 'Bootstrap CSS (~ = wwwroot).'],
      ['@{ ViewData["Title"] = "Students"; }', 'In a View: set the page title.'],
    ],
    write: [
      { q: 'Write the complete <b>_Layout.cshtml</b> (My University): head with charset, title from ViewData, bootstrap css, Styles section; body with header, nav (Home, Students, About links with tag helpers), main with RenderBody, footer, jquery + bootstrap scripts, Scripts section.', a: F('Views/Shared/_Layout.cshtml')`
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <title>@ViewData["Title"] - My University</title>

    <link rel="stylesheet"
          href="~/lib/bootstrap/dist/css/bootstrap.min.css" />

    @RenderSection("Styles", required: false)
</head>

<body>

    <!-- Header -->
    <header class="bg-primary text-white p-3">
        <h2>My University</h2>
    </header>

    <!-- Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container">
            <a class="navbar-brand" asp-controller="Home"
               asp-action="Index">Home</a>

            <a class="nav-link text-white"
               asp-controller="Students"
               asp-action="Index">Students</a>

            <a class="nav-link text-white"
               asp-controller="Home"
               asp-action="About">About</a>
        </div>
    </nav>

    <!-- Main Content -->
    <main class="container mt-4">

        @RenderBody()

    </main>

    <!-- Footer -->
    <footer class="bg-dark text-white text-center p-3 mt-5">
        Copyright © 2026 My University
    </footer>

    <!-- Scripts -->
    <script src="~/lib/jquery/dist/jquery.min.js"></script>

    <script src="~/lib/bootstrap/dist/js/bootstrap.bundle.min.js"></script>

    @RenderSection("Scripts", required: false)
</body>
</html>` },
      { q: 'Write the <b>minimal layout skeleton</b> with only: title from ViewData, the Styles section in head, RenderBody in body, and the Scripts section at the end of body.', a: K`
<head>
    <title>@ViewData["Title"]</title>

    @RenderSection("Styles", required: false)
</head>

<body>

@RenderBody()

@RenderSection("Scripts", required: false)

</body>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c4l2', t: '_ViewStart.cshtml and choosing a Layout', src: 'Chapter 4, pages 7-8',
    body: [`
<h4>Method 1: _ViewStart.cshtml (recommended)</h4>`,
F('Views/_ViewStart.cshtml')`
@{
    Layout = "_Layout";
}`,
`<p>All Views under the Views folder use <code>_Layout.cshtml</code> by default. You do not repeat it in every View.</p>
<h4>Method 2: set the Layout inside one View</h4>`,
F('Views/Home/Index.cshtml')`
@{
    Layout = "_Layout";
    ViewData["Title"] = "Home";
}
<h1>Welcome to My University</h1>
<p>This is the Home page.</p>`,
`<p>Useful when one View needs a <b>different</b> layout.</p>
<div class="trap"><code>_ViewStart.cshtml</code> does <b>not</b> find the View. Routing and the Razor View engine locate the View; <code>_ViewStart</code> only sets the default <b>Layout</b>.</div>`],
    syntax: [
      ['@{ Layout = "_Layout"; }', 'In Views/_ViewStart.cshtml: default layout for all views.'],
      ['@{ Layout = "_Layout"; ViewData["Title"] = "Home"; }', 'Per-view layout + title.'],
    ],
    write: [
      { q: 'Write <b>Views/_ViewStart.cshtml</b> that makes all Views use _Layout.', a: F('Views/_ViewStart.cshtml')`
@{
    Layout = "_Layout";
}` },
      { q: 'Write <b>Views/Home/Index.cshtml</b> that sets its own layout to _Layout, title "Home", then h1 "Welcome to My University" and paragraph "This is the Home page."', a: F('Views/Home/Index.cshtml')`
@{
    Layout = "_Layout";
    ViewData["Title"] = "Home";
}
<h1>Welcome to My University</h1>
<p>This is the Home page.</p>` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c4l3', t: 'Layout Sections: @section and required true/false', src: 'Chapter 4, pages 8-11',
    body: [`
<p>A <b>Section</b> is an area in the Layout where one specific View can insert extra HTML, CSS or JS. Example: only the Students page needs special CSS.</p>
<div class="flow"><span class="bx">Layout<small>@RenderSection("Styles", required: false)</small></span><span class="ar">←</span><span class="bx hi">View<small>@section Styles { ... }</small></span></div>`,
F('Views/Students/Index.cshtml')`
@{
    ViewData["Title"] = "Students";
}

@section Styles {
    <style>
        h1 {
            color: blue;
        }

        .student {
            background-color: lightyellow;
            padding: 10px;
        }
    </style>
}

<h1>Students List</h1>

<div class="student">
    Student 1: Ahmad
</div>
<div class="student">
    Student 2: Ali
</div>
@section Scripts {
    <script>
        console.log("Students page loaded");
    </script>
}`,
`<p>What happens: (1) the Layout loads, (2) the View content goes into <code>@RenderBody()</code>, (3) <code>@section Styles</code> goes into <code>@RenderSection("Styles")</code>, (4) <code>@section Scripts</code> goes into <code>@RenderSection("Scripts")</code>.</p>
<div class="tbl"><table><thead><tr><th></th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>required: false</code></td><td>A View <b>may</b> define the section. No error if it doesn't. (Recommended for most sections.)</td></tr>
<tr><td><code>required: true</code></td><td><b>Every</b> View using this Layout must define it, otherwise a <b>runtime exception</b>.</td></tr>
</tbody></table></div>
<div class="note"><b>Rules:</b> defined in a View with <code>@section</code> · rendered in the Layout with <code>@RenderSection()</code> · can contain HTML, CSS or JS · a section is not <code>@RenderBody()</code> · a section defined by a View is available to its Layout, not automatically to a Partial View.</div>`],
    syntax: [
      ['@section Styles { <style> ... </style> }', 'In a View: CSS for this page only.'],
      ['@section Scripts { <script> ... </script> }', 'In a View: JS for this page only.'],
      ['@RenderSection("Scripts", required: false)', 'In the Layout: optional.'],
      ['@RenderSection("Scripts", required: true)', 'In the Layout: every View must define it.'],
    ],
    write: [
      { q: 'Write <b>Views/Students/Index.cshtml</b>: title "Students", a Styles section (h1 blue, .student lightyellow with padding 10px), h1 "Students List", two .student divs (Ahmad, Ali), and a Scripts section logging "Students page loaded".', a: F('Views/Students/Index.cshtml')`
@{
    ViewData["Title"] = "Students";
}

@section Styles {
    <style>
        h1 {
            color: blue;
        }

        .student {
            background-color: lightyellow;
            padding: 10px;
        }
    </style>
}

<h1>Students List</h1>

<div class="student">
    Student 1: Ahmad
</div>
<div class="student">
    Student 2: Ali
</div>
@section Scripts {
    <script>
        console.log("Students page loaded");
    </script>
}` },
      { q: 'Write the Layout line for an <b>optional</b> Scripts section, then the line for a <b>required</b> Scripts section.', a: K`
@RenderSection("Scripts", required: false)
@RenderSection("Scripts", required: true)` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c4l4', t: 'Complete Layout example (StudentManagement)', src: 'Chapter 4, pages 12-16',
    body: [`
<p>Project structure: Controllers/HomeController.cs, StudentsController.cs · Models/Student.cs · Views/Shared/_Layout.cshtml, Home/Index.cshtml, Students/Index.cshtml, _ViewStart.cshtml.</p>`,
F('Models/Student.cs')`
namespace StudentManagement.Models
{
    public class Student
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public int Age { get; set; }

        public string Major { get; set; }
    }
}`,
F('Controllers/StudentsController.cs')`
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Models;

namespace StudentManagement.Controllers
{
    public class StudentsController : Controller
    {
        public IActionResult Index()
        {
            List<Student> students = new List<Student>()
            {
                new Student
                {
                    Id = 1,
                    Name = "Ahmad",
                    Age = 22,
                    Major = "Cyber Security"
                },

                new Student
                {
                    Id = 2,
                    Name = "Ali",
                    Age = 23,
                    Major = "Software Engineering"
                },

                new Student
                {
                    Id = 3,
                    Name = "Sara",
                    Age = 21,
                    Major = "Computer Science"
                }
            };

            return View(students);
        }
    }
}`,
F('Views/Shared/_Layout.cshtml')`
<!DOCTYPE html>
<html>
<head>
    <title>@ViewData["Title"] - University</title>

    <link rel="stylesheet"
          href="~/lib/bootstrap/dist/css/bootstrap.min.css" />

    @RenderSection("Styles", required: false)
</head>

<body>

    <header class="bg-primary text-white p-3">
        <h2>University Management System</h2>
    </header>

    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container">

            <a class="nav-link text-white"
               asp-controller="Home"
               asp-action="Index">Home</a>

            <a class="nav-link text-white"
               asp-controller="Students"
               asp-action="Index">Students</a>

        </div>
    </nav>

    <div class="container mt-4">

        @RenderBody()

    </div>

    <footer class="bg-dark text-white text-center p-3 mt-5">
        University © 2026
    </footer>

    @RenderSection("Scripts", required: false)

</body>
</html>`,
F('Views/_ViewStart.cshtml')`
@{
    Layout = "_Layout";
}`,
F('Views/Students/Index.cshtml')`
@model List<StudentManagement.Models.Student>

@{
    ViewData["Title"] = "Students";
}

@section Styles {
    <style>
        h1 {
            color: blue;
        }
    </style>
}

<h1>Students List</h1>

<table class="table table-bordered">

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
</table>
@section Scripts {
    <script>
        console.log("Students page is ready");
    </script>
}`,
`<p>Run: <code>https://localhost:xxxx/Students/Index</code>. The controller is <b>StudentsController</b> (with an s), so the folder is <b>Views/Students</b>.</p>`],
    syntax: [
      ['public class StudentsController : Controller', 'Plural name → Views/Students/ folder.'],
      ['List<Student> students = new List<Student>() { ... };', 'Note the () after List<Student> in this chapter.'],
      ['<table class="table table-bordered">', 'Bootstrap table.'],
      ['@section Styles { <style> h1 { color: blue; } </style> }', 'Page CSS.'],
    ],
    write: [
      { q: 'Write <b>StudentsController</b> (namespace StudentManagement.Controllers) whose Index returns a list: Ahmad (1, 22, Cyber Security), Ali (2, 23, Software Engineering), Sara (3, 21, Computer Science).', a: F('Controllers/StudentsController.cs')`
using Microsoft.AspNetCore.Mvc;
using StudentManagement.Models;

namespace StudentManagement.Controllers
{
    public class StudentsController : Controller
    {
        public IActionResult Index()
        {
            List<Student> students = new List<Student>()
            {
                new Student
                {
                    Id = 1,
                    Name = "Ahmad",
                    Age = 22,
                    Major = "Cyber Security"
                },

                new Student
                {
                    Id = 2,
                    Name = "Ali",
                    Age = 23,
                    Major = "Software Engineering"
                },

                new Student
                {
                    Id = 3,
                    Name = "Sara",
                    Age = 21,
                    Major = "Computer Science"
                }
            };

            return View(students);
        }
    }
}` },
      { q: 'Write the StudentManagement <b>_Layout.cshtml</b>: title "- University", bootstrap css, Styles section, header "University Management System", nav with Home and Students links, container div with RenderBody, footer "University © 2026", Scripts section.', a: F('Views/Shared/_Layout.cshtml')`
<!DOCTYPE html>
<html>
<head>
    <title>@ViewData["Title"] - University</title>

    <link rel="stylesheet"
          href="~/lib/bootstrap/dist/css/bootstrap.min.css" />

    @RenderSection("Styles", required: false)
</head>

<body>

    <header class="bg-primary text-white p-3">
        <h2>University Management System</h2>
    </header>

    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
        <div class="container">

            <a class="nav-link text-white"
               asp-controller="Home"
               asp-action="Index">Home</a>

            <a class="nav-link text-white"
               asp-controller="Students"
               asp-action="Index">Students</a>

        </div>
    </nav>

    <div class="container mt-4">

        @RenderBody()

    </div>

    <footer class="bg-dark text-white text-center p-3 mt-5">
        University © 2026
    </footer>

    @RenderSection("Scripts", required: false)

</body>
</html>` },
      { q: 'Write <b>Views/Students/Index.cshtml</b>: model list, title "Students", Styles section (h1 blue), h1, bootstrap bordered table (thead ID/Name/Age/Major + foreach rows), Scripts section logging "Students page is ready".', a: F('Views/Students/Index.cshtml')`
@model List<StudentManagement.Models.Student>

@{
    ViewData["Title"] = "Students";
}

@section Styles {
    <style>
        h1 {
            color: blue;
        }
    </style>
}

<h1>Students List</h1>

<table class="table table-bordered">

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
</table>
@section Scripts {
    <script>
        console.log("Students page is ready");
    </script>
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c4l5', t: 'Partial Views: create one and use it', src: 'Chapter 4, pages 17-21',
    body: [`
<p>A <b>Partial View</b> is a small reusable piece of a Razor View. Write it once, use it in many views.</p>
<ul><li><b>Code reusability</b>: write once, use many times.</li><li><b>Easy maintenance</b>: change once, all pages update.</li><li><b>Organized code</b>: split big views.</li><li><b>Less duplication</b>.</li></ul>
<div class="trap">A Partial View has <b>no controller action</b> of its own. It is rendered as part of another view. Its name starts with an underscore <code>_</code> by convention, and it lives in <code>Views/Shared</code>.</div>`,
F('Models/Student.cs')`
namespace PartialViewDemo.Models
{
    public class Student
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int Age { get; set; }
        public string Major { get; set; }
    }
}`,
F('Views/Shared/_StudentInfo.cshtml')`
@model PartialViewDemo.Models.Student

<div class="card border-primary p-3 mb-3">

    <h3>Student Information</h3>

    <p><strong>ID:</strong> @Model.Id</p>

    <p><strong>Name:</strong> @Model.Name</p>

    <p><strong>Age:</strong> @Model.Age</p>

    <p><strong>Major:</strong> @Model.Major</p>

</div>`,
F('Controllers/HomeController.cs')`
using Microsoft.AspNetCore.Mvc;
using PartialViewDemo.Models;
namespace PartialViewDemo.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            Student student = new Student
            {
                Id = 1,
                Name = "Ahmad",
                Age = 22,
                Major = "Cyber Security"
            };
            return View(student);
        }
    }
}`,
F('Views/Home/Index.cshtml')`
@model PartialViewDemo.Models.Student
<h1>Student Details Page</h1>
<hr />
<h2>Main View</h2>
<p>Welcome to the Student Management System.</p>
<hr />
<h2>Student Information (Partial View)</h2>
<partial name="_StudentInfo" model="Model" />`,
`<div class="flow"><span class="bx">HomeController.Index()<small>creates student</small></span><span class="ar">→</span><span class="bx">Index.cshtml<small>main view</small></span><span class="ar">→</span><span class="bx hi">&lt;partial name="_StudentInfo" model="Model" /&gt;</span><span class="ar">→</span><span class="bx">_StudentInfo.cshtml<small>renders the card</small></span></div>
<p>This is the <b>Partial Tag Helper</b>. <code>model="Model"</code> passes the Student object from the main view to the partial.</p>`],
    syntax: [
      ['Views/Shared/_StudentInfo.cshtml', 'Where partials live; name starts with _.'],
      ['@model PartialViewDemo.Models.Student', 'The partial receives one Student.'],
      ['<p><strong>Name:</strong> @Model.Name</p>', 'Display inside the partial.'],
      ['<partial name="_StudentInfo" model="Model" />', 'Render the partial and pass the model.'],
    ],
    write: [
      { q: 'Write the partial view <b>_StudentInfo.cshtml</b>: model PartialViewDemo.Models.Student, a div "card border-primary p-3 mb-3" with h3 "Student Information" and ID, Name, Age, Major in strong labels.', a: F('Views/Shared/_StudentInfo.cshtml')`
@model PartialViewDemo.Models.Student

<div class="card border-primary p-3 mb-3">

    <h3>Student Information</h3>

    <p><strong>ID:</strong> @Model.Id</p>

    <p><strong>Name:</strong> @Model.Name</p>

    <p><strong>Age:</strong> @Model.Age</p>

    <p><strong>Major:</strong> @Model.Major</p>

</div>` },
      { q: 'Write <b>HomeController</b> (namespace PartialViewDemo.Controllers) whose Index creates student Ahmad (1, 22, Cyber Security) and returns it.', a: F('Controllers/HomeController.cs')`
using Microsoft.AspNetCore.Mvc;
using PartialViewDemo.Models;
namespace PartialViewDemo.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            Student student = new Student
            {
                Id = 1,
                Name = "Ahmad",
                Age = 22,
                Major = "Cyber Security"
            };
            return View(student);
        }
    }
}` },
      { q: 'Write the main <b>Index.cshtml</b>: h1 "Student Details Page", hr, h2 "Main View", welcome paragraph, hr, h2 "Student Information (Partial View)" then render _StudentInfo passing the Model with the tag helper.', a: F('Views/Home/Index.cshtml')`
@model PartialViewDemo.Models.Student
<h1>Student Details Page</h1>
<hr />
<h2>Main View</h2>
<p>Welcome to the Student Management System.</p>
<hr />
<h2>Student Information (Partial View)</h2>
<partial name="_StudentInfo" model="Model" />` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c4l6', t: 'Three ways to render a Partial View', src: 'Chapter 4, pages 22-24',
    body: [`
<h4>Method 1: Partial Tag Helper (recommended, simple)</h4>`,
K`
<partial name="_StudentInfo" />
<partial name="_StudentInfo" model="Model" />`,
K`
@model PartialViewDemo.Models.Student
<h1>Student Details</h1>
<partial name="_StudentInfo" model="Model" />`,
`<h4>Method 2: Html.PartialAsync() (returns HTML content)</h4>`,
K`
@await Html.PartialAsync("_StudentInfo")
@await Html.PartialAsync("_StudentInfo", Model)`,
K`
@model PartialViewDemo.Models.Student
<h1>Student Details</h1>
<hr />
@await Html.PartialAsync("_StudentInfo", Model)`,
`<p><code>@await</code> waits for the async rendering; the returned HTML is inserted. Use <code>PartialAsync()</code>, not the old synchronous <code>Html.Partial()</code>.</p>
<h4>Method 3: Html.RenderPartialAsync() (writes directly to the output)</h4>`,
K`
@{
    await Html.RenderPartialAsync("_StudentInfo", Model);
}`,
K`
@model PartialViewDemo.Models.Student

<h1>Student Details</h1>

<hr />

@{
    await Html.RenderPartialAsync("_StudentInfo", Model);
}`,
`<div class="trap">RenderPartialAsync is called <b>inside a code block <code>@{ }</code></b> and the line ends with <b>;</b>. PartialAsync is written with <b>@await</b> directly, no semicolon.</div>
<div class="tbl"><table><thead><tr><th>Feature</th><th>&lt;partial&gt;</th><th>PartialAsync</th><th>RenderPartialAsync</th></tr></thead><tbody>
<tr><td>Syntax</td><td><code>&lt;partial&gt;</code></td><td><code>@await</code></td><td><code>@{ await ...; }</code></td></tr>
<tr><td>Asynchronous</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Returns HTML content</td><td>No (tag helper renders it)</td><td>Yes</td><td>No</td></tr>
<tr><td>Writes directly to output</td><td>Through rendering</td><td>No, returns content</td><td>Yes</td></tr>
<tr><td>Passes Model</td><td>Yes</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Ease of use</td><td>Very easy</td><td>Easy</td><td>More verbose</td></tr>
</tbody></table></div>`],
    syntax: [
      ['<partial name="_StudentInfo" model="Model" />', 'Tag helper. Clean and simple.'],
      ['@await Html.PartialAsync("_StudentInfo", Model)', 'Returns HTML; written with @await.'],
      ['@{ await Html.RenderPartialAsync("_StudentInfo", Model); }', 'Writes directly; inside a code block with ;'],
    ],
    write: [
      { q: 'Write the main view (model Student, h1 "Student Details", hr) that renders _StudentInfo with <b>Html.PartialAsync</b>.', a: K`
@model PartialViewDemo.Models.Student
<h1>Student Details</h1>
<hr />
@await Html.PartialAsync("_StudentInfo", Model)` },
      { q: 'Write the main view (model Student, h1 "Student Details", hr) that renders _StudentInfo with <b>Html.RenderPartialAsync</b>.', a: K`
@model PartialViewDemo.Models.Student

<h1>Student Details</h1>

<hr />

@{
    await Html.RenderPartialAsync("_StudentInfo", Model);
}` },
      { q: 'Write the three one-line forms that render "_StudentInfo" with Model: tag helper, PartialAsync, RenderPartialAsync.', a: K`
<partial name="_StudentInfo" model="Model" />
@await Html.PartialAsync("_StudentInfo", Model)
@{
    await Html.RenderPartialAsync("_StudentInfo", Model);
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c4l7', t: 'Practical: display many students with one Partial View', src: 'Chapter 4, pages 25-27',
    body: [`
<p>The controller sends a <b>list</b>. The main view loops and renders the <b>same partial</b> once per student. The partial receives <b>one</b> Student, not the list.</p>`,
F('Controllers/HomeController.cs')`
using Microsoft.AspNetCore.Mvc;
using PartialViewDemo.Models;

namespace PartialViewDemo.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            List<Student> students = new List<Student>
            {
                new Student
                {
                    Id = 1,
                    Name = "Ahmad",
                    Age = 22,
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
                    Age = 23,
                    Major = "Computer Science"
                }
            };

            return View(students);
        }
    }
}`,
F('Views/Shared/_StudentCard.cshtml')`
@model PartialViewDemo.Models.Student

<div class="card p-3 mb-3">

    <h3>@Model.Name</h3>

    <p>Student ID: @Model.Id</p>

    <p>Age: @Model.Age</p>

    <p>Major: @Model.Major</p>

</div>`,
F('Views/Home/Index.cshtml')`
@model List<PartialViewDemo.Models.Student>

<h1>Student Management System</h1>

<hr />

@foreach (var student in Model)
{
    <partial name="_StudentCard"
             model="student" />
}`,
`<div class="note"><b>One</b> partial file, rendered <b>three</b> times. That is the main benefit. Notice <code>model="student"</code> (the loop variable), not <code>Model</code>.</div>`],
    syntax: [
      ['@model List<PartialViewDemo.Models.Student>', 'Main view gets the list.'],
      ['@foreach (var student in Model) { <partial name="_StudentCard" model="student" /> }', 'Render the partial per item.'],
      ['@model PartialViewDemo.Models.Student', 'Partial gets ONE student.'],
    ],
    write: [
      { q: 'Write the partial <b>_StudentCard.cshtml</b>: div "card p-3 mb-3" with h3 name, Student ID, Age, Major.', a: F('Views/Shared/_StudentCard.cshtml')`
@model PartialViewDemo.Models.Student

<div class="card p-3 mb-3">

    <h3>@Model.Name</h3>

    <p>Student ID: @Model.Id</p>

    <p>Age: @Model.Age</p>

    <p>Major: @Model.Major</p>

</div>` },
      { q: 'Write the main <b>Index.cshtml</b>: model list of students, h1 "Student Management System", hr, then render _StudentCard for each student.', a: F('Views/Home/Index.cshtml')`
@model List<PartialViewDemo.Models.Student>

<h1>Student Management System</h1>

<hr />

@foreach (var student in Model)
{
    <partial name="_StudentCard"
             model="student" />
}` },
      { q: 'Write the <b>HomeController</b> Index for this example returning a list of 3 students: Ahmad (1, 22, Cyber Security), Sara (2, 21, Software Engineering), Omar (3, 23, Computer Science).', a: F('Controllers/HomeController.cs')`
using Microsoft.AspNetCore.Mvc;
using PartialViewDemo.Models;

namespace PartialViewDemo.Controllers
{
    public class HomeController : Controller
    {
        public IActionResult Index()
        {
            List<Student> students = new List<Student>
            {
                new Student
                {
                    Id = 1,
                    Name = "Ahmad",
                    Age = 22,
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
                    Age = 23,
                    Major = "Computer Science"
                }
            };

            return View(students);
        }
    }
}` },
    ]
  }
  ]
});
