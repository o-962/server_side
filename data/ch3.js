/* Chapter 3: URL Routing. Source: chapter#3.pdf (pages 1-31). */
window.COURSE.chapters.push({
  id: 'ch3', label: 'Chapter 3',
  title: 'URL Routing: conventional routes, constraints, attribute routing',
  blurb: 'URL patterns, Program.cs and MapControllerRoute, custom routes, multiple parameters, route constraints, attribute routing.',
  lessons: [
  /* ------------------------------------------------------------ */
  {
    id: 'c3l1', t: 'URL routing, URL patterns and Program.cs', src: 'Chapter 3, pages 2-7',
    body: [`
<p><b>URL Routing</b> is how ASP.NET Core MVC decides which <b>Controller</b> and <b>Action</b> handle an incoming URL.</p>
<div class="flow"><span class="bx">https://localhost:7001/<b>Student</b>/<b>Details</b>/<b>5</b></span><span class="ar">→</span><span class="bx hi">StudentController<small>controller</small></span><span class="bx hi">Details()<small>action</small></span><span class="bx hi">id = 5<small>parameter</small></span></div>`,
K`
public IActionResult Details(int id)
{
    return Content($"Student ID is {id}");
}`,
`<p>Visiting <code>/Student/Details/5</code> shows <b>Student ID is 5</b>.</p>
<h4>The default pattern</h4>
<div class="tbl"><table><thead><tr><th>Part</th><th>Meaning</th><th>Example</th></tr></thead><tbody>
<tr><td><code>{controller}</code></td><td>Controller name without "Controller"</td><td>Student</td></tr>
<tr><td><code>{action}</code></td><td>Method name</td><td>Details</td></tr>
<tr><td><code>{id?}</code></td><td>Optional parameter (the <b>?</b>)</td><td>5</td></tr>
</tbody></table></div>
<p><code>/Student/Index</code> → Student, Index, no id · <code>/Student/Edit/3</code> → Student, Edit, 3 · <code>/</code> → defaults: HomeController.Index().</p>
<h4>Program.cs: the standard file</h4>`,
F('Program.cs')`
var builder = WebApplication.CreateBuilder(args);
// Step 1: Register MVC services
builder.Services.AddControllersWithViews();
var app = builder.Build();
// Step 2: Configure middleware
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();
// Step 3: Register the default MVC route
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");
app.Run();`,
`<div class="tbl"><table><thead><tr><th>Piece</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>MapControllerRoute</code></td><td>Registers a route for MVC controllers and actions</td></tr>
<tr><td><code>name: "default"</code></td><td>Name of the route</td></tr>
<tr><td><code>{controller=Home}</code></td><td>Default controller = Home</td></tr>
<tr><td><code>{action=Index}</code></td><td>Default action = Index</td></tr>
<tr><td><code>{id?}</code></td><td>Optional id</td></tr>
</tbody></table></div>
<div class="note">Memorize the order: <b>builder → AddControllersWithViews → Build → (error handling) → UseHttpsRedirection → UseStaticFiles → UseRouting → UseAuthorization → MapControllerRoute → Run</b>.</div>
<h4>A controller to test routing</h4>`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
namespace RoutingDemo.Controllers
{
    public class StudentController : Controller
    {
        // URL: /Student/Index
        public IActionResult Index()
        {
            return Content("Welcome to the Student Index page");
        }
        // URL: /Student/Details/5
        public IActionResult Details(int id)
        {
            return Content($"Student ID is {id}");
        }
        // URL: /Student/Information
        public IActionResult Information()
        {
            return Content("This page contains student information.");
        }
    }
}`],
    syntax: [
      ['var builder = WebApplication.CreateBuilder(args);', 'First line of Program.cs.'],
      ['builder.Services.AddControllersWithViews();', 'Register MVC services.'],
      ['var app = builder.Build();', 'Build the app.'],
      ['if (!app.Environment.IsDevelopment()) { app.UseExceptionHandler("/Home/Error"); app.UseHsts(); }', 'Error page outside development.'],
      ['app.UseHttpsRedirection(); app.UseStaticFiles(); app.UseRouting(); app.UseAuthorization();', 'Middleware in this order.'],
      ['app.MapControllerRoute(name: "default", pattern: "{controller=Home}/{action=Index}/{id?}");', 'The default conventional route.'],
      ['app.Run();', 'Last line: start the app.'],
      ['return Content($"Student ID is {id}");', 'Test output for a route.'],
    ],
    write: [
      { q: 'Write the complete standard <b>Program.cs</b> (with the 3 step comments): register MVC, build, error handling outside development, the 4 middleware lines, the default route, run.', a: F('Program.cs')`
var builder = WebApplication.CreateBuilder(args);
// Step 1: Register MVC services
builder.Services.AddControllersWithViews();
var app = builder.Build();
// Step 2: Configure middleware
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();
// Step 3: Register the default MVC route
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");
app.Run();` },
      { q: 'Write the RoutingDemo <b>StudentController</b> (namespace RoutingDemo.Controllers) with Index ("Welcome to the Student Index page"), Details(int id) ($"Student ID is {id}") and Information ("This page contains student information."), each with its URL comment.', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;
namespace RoutingDemo.Controllers
{
    public class StudentController : Controller
    {
        // URL: /Student/Index
        public IActionResult Index()
        {
            return Content("Welcome to the Student Index page");
        }
        // URL: /Student/Details/5
        public IActionResult Details(int id)
        {
            return Content($"Student ID is {id}");
        }
        // URL: /Student/Information
        public IActionResult Information()
        {
            return Content("This page contains student information.");
        }
    }
}` },
      { q: 'Write only the default route registration (MapControllerRoute) with name "default" and defaults Home / Index / optional id.', a: K`
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c3l2', t: 'Custom conventional routes, static segments, route order', src: 'Chapter 3, pages 8-11',
    body: [`
<p>Goal URLs: <code>/students</code>, <code>/students/details/5</code>, <code>/students/information</code>. The URL starts with <b>students</b> but the controller is <b>Student</b>.</p>`,
F('Program.cs')`
// Custom route
app.MapControllerRoute(
    name: "students",
    pattern: "students/{action=Index}/{id?}",
    defaults: new { controller = "Student" });

// Default route
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");`,
`<div class="tbl"><table><thead><tr><th>Part</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>students</code></td><td>A fixed (static) URL segment</td></tr>
<tr><td><code>{action=Index}</code></td><td>Action defaults to Index</td></tr>
<tr><td><code>{id?}</code></td><td>Optional id</td></tr>
<tr><td><code>defaults: new { controller = "Student" }</code></td><td>The pattern has no {controller}, so the controller is fixed here</td></tr>
</tbody></table></div>
<p>/students → Index() · /students/details/10 → Details(10) · /students/information → Information().</p>
<div class="trap"><b>Order matters.</b> Register the <b>specific</b> custom route <b>before</b> the general default route. Conventional routes are tried in the order they are registered.</div>
<h4>A fully static URL mapped to a controller and action</h4>`,
F('Program.cs')`
app.MapControllerRoute(
    name: "student-list",
    pattern: "University/StudentList",
    defaults: new
    {
        controller = "Student",
        action = "Index"
    });

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");`,
K`
public IActionResult Index()
{
    return Content("Student List");
}`,
`<p><code>https://localhost:7000/University/StudentList</code> → <b>Student List</b>. The URL does not need to contain the real controller or action names.</p>
<h4>Example 2: a route with a default action</h4>`,
K`
app.MapControllerRoute(
    name: "students",
    pattern: "Students/{action=Index}/{id?}",
    defaults: new { controller = "Student" });

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");`],
    syntax: [
      ['pattern: "students/{action=Index}/{id?}"', 'Static first segment + default action + optional id.'],
      ['defaults: new { controller = "Student" }', 'Fix the controller when the pattern has no {controller}.'],
      ['defaults: new { controller = "Student", action = "Index" }', 'Fix both for a fully static URL.'],
      ['pattern: "University/StudentList"', 'Fully static URL.'],
      ['Custom route BEFORE default route', 'Specific first, general last.'],
    ],
    write: [
      { q: 'Write the two route registrations: a custom route "students" with pattern students/{action=Index}/{id?} fixed to the Student controller, then the default route. Include the comments.', a: F('Program.cs')`
// Custom route
app.MapControllerRoute(
    name: "students",
    pattern: "students/{action=Index}/{id?}",
    defaults: new { controller = "Student" });

// Default route
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");` },
      { q: 'Map the static URL <code>University/StudentList</code> (route name "student-list") to StudentController.Index, then the default route.', a: F('Program.cs')`
app.MapControllerRoute(
    name: "student-list",
    pattern: "University/StudentList",
    defaults: new
    {
        controller = "Student",
        action = "Index"
    });

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c3l3', t: 'Multiple parameters in a route', src: 'Chapter 3, pages 12-13',
    body: [`
<p>A pattern can mix <b>static</b> segments and several <b>parameters</b>:</p>`,
F('Program.cs')`
app.MapControllerRoute(
    name: "studentSearch",
    pattern: "University/{department}/Student/{id}/{name}",
    defaults: new
    {
        controller = "Student",
        action = "Search"
    }
);

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}"
);`,
`<div class="tbl"><table><thead><tr><th>Segment</th><th>Type</th><th>Example</th></tr></thead><tbody>
<tr><td>University</td><td>Static</td><td>University</td></tr>
<tr><td>{department}</td><td>Parameter 1</td><td>CyberSecurity</td></tr>
<tr><td>Student</td><td>Static</td><td>Student</td></tr>
<tr><td>{id}</td><td>Parameter 2</td><td>100</td></tr>
<tr><td>{name}</td><td>Parameter 3</td><td>Ahmad</td></tr>
</tbody></table></div>`,
F('Controllers/StudentController.cs')`
public IActionResult Search(string department, int id, string name)
{
    return Content(
        $"Department: {department}, " +
        $"Student ID: {id}, " +
        $"Student Name: {name}"
    );
}`,
`<p><code>/University/CyberSecurity/Student/100/Ahmad</code> → Department: CyberSecurity, Student ID: 100, Student Name: Ahmad. The action parameter names must match the <code>{...}</code> names.</p>`],
    syntax: [
      ['pattern: "University/{department}/Student/{id}/{name}"', 'Static + 3 parameters.'],
      ['defaults: new { controller = "Student", action = "Search" }', 'Which action handles it.'],
      ['public IActionResult Search(string department, int id, string name)', 'Parameters with the same names.'],
    ],
    write: [
      { q: 'Register the route "studentSearch" with pattern University/{department}/Student/{id}/{name} going to Student/Search, followed by the default route.', a: F('Program.cs')`
app.MapControllerRoute(
    name: "studentSearch",
    pattern: "University/{department}/Student/{id}/{name}",
    defaults: new
    {
        controller = "Student",
        action = "Search"
    }
);

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}"
);` },
      { q: 'Write the Search action that receives department, id, name and returns the content "Department: ..., Student ID: ..., Student Name: ..." using three interpolated strings.', a: K`
public IActionResult Search(string department, int id, string name)
{
    return Content(
        $"Department: {department}, " +
        $"Student ID: {id}, " +
        $"Student Name: {name}"
    );
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c3l4', t: 'Route constraints (int, alpha, minlength, range, ...)', src: 'Chapter 3, pages 14-20',
    body: [`
<p>A <b>route constraint</b> restricts what value a URL parameter accepts. Syntax: <code>{name:constraint}</code>. If the value does not match, the route does not match (e.g. <code>/Student/Details/abc</code> with <code>{id:int}</code>).</p>`,
K`
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id:int?}"
);`,
`<p><code>{id:int?}</code> → id = parameter · int = constraint · ? = optional.</p><h4>Example 1: int</h4>`,
K`
using Microsoft.AspNetCore.Mvc;
public class StudentController : Controller
{
    public IActionResult Details(int id)
    {
        return Content("Student ID = " + id);
    }
}`,
`<h4>Example 2: alpha (letters only)</h4>`,
K`
using Microsoft.AspNetCore.Mvc;

public class DepartmentController : Controller
{
    public IActionResult Details(string name)
    {
        return Content("Department Name = " + name);
    }
}

app.MapControllerRoute(
    name: "department",
    pattern: "Department/Details/{name:alpha}",
    defaults: new { controller = "Department", action = "Details" }
);`,
`<p>/Department/Details/IT valid · /Department/Details/IT123 invalid · /Department/Details/123 invalid.</p><h4>Example 3: minlength / maxlength</h4>`,
K`
using Microsoft.AspNetCore.Mvc;

public class AccountController : Controller
{
    public IActionResult Profile(string username)
    {
        return Content("Welcome " + username);
    }
}

app.MapControllerRoute(
    name: "account",
    pattern: "Account/Profile/{username:minlength(3):maxlength(10)}",
    defaults: new { controller = "Account", action = "Profile" }
);`,
`<p>Ali (3) valid · Ahmad valid · Jo (2) invalid · Christopher (11) invalid.</p><h4>Example 4: range</h4>`,
K`
app.MapControllerRoute(
    name: "student",
    pattern: "Student/Details/{id:range(1,100)}",
    defaults: new { controller = "Student", action = "Details" }
);`,
`<p>1, 50, 100 valid (inclusive) · 0 and 150 invalid.</p><h4>Example 5: multiple constraints on one parameter</h4>`,
K`
app.MapControllerRoute(
    name: "student",
    pattern: "Student/Details/{id:int:range(1,100)}",
    defaults: new { controller = "Student", action = "Details" }
);`,
`<p>50 valid · 150, abc, -5 invalid. Chain constraints with <code>:</code>.</p>
<div class="tbl"><table><thead><tr><th>Constraint</th><th>Description</th><th>Example</th></tr></thead><tbody>
<tr><td>int / long</td><td>Integer / long integer</td><td><code>{id:int}</code></td></tr>
<tr><td>bool</td><td>Boolean</td><td><code>{active:bool}</code></td></tr>
<tr><td>decimal / double / float</td><td>Numbers</td><td><code>{price:decimal}</code></td></tr>
<tr><td>guid</td><td>GUID</td><td><code>{id:guid}</code></td></tr>
<tr><td>alpha</td><td>Letters only</td><td><code>{name:alpha}</code></td></tr>
<tr><td>minlength(n) / maxlength(n)</td><td>Min / max length</td><td><code>{name:minlength(3)}</code></td></tr>
<tr><td>length(n)</td><td>Exact length</td><td><code>{code:length(5)}</code></td></tr>
<tr><td>range(a,b)</td><td>Numeric range</td><td><code>{id:range(1,100)}</code></td></tr>
<tr><td>min(n) / max(n)</td><td>Min / max value</td><td><code>{age:min(18)}</code></td></tr>
<tr><td>regex(...)</td><td>Regular expression</td><td><code>{code:regex(^[A-Z]+$)}</code></td></tr>
</tbody></table></div>
<h4>Complete practical example</h4>`,
F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;

public class StudentController : Controller
{
    public IActionResult Details(int id)
    {
        return Content($"Student ID: {id}");
    }

    public IActionResult Search(string name)
    {
        return Content($"Searching for student: {name}");
    }

    public IActionResult ByAge(int age)
    {
        return Content($"Student Age: {age}");
    }
}`,
F('Program.cs')`
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.UseRouting();
app.MapControllerRoute(
    name: "studentDetails",
    pattern: "Student/Details/{id:int:range(1,100)}",
    defaults: new { controller = "Student", action = "Details" }
);
app.MapControllerRoute(
    name: "studentSearch",
    pattern: "Student/Search/{name:alpha}",
    defaults: new { controller = "Student", action = "Search" }
);
app.Run();`],
    syntax: [
      ['{id:int?}', 'Optional integer id.'],
      ['{name:alpha}', 'Letters only.'],
      ['{username:minlength(3):maxlength(10)}', 'Two constraints chained with :'],
      ['{id:range(1,100)}', '1 to 100 inclusive.'],
      ['{id:int:range(1,100)}', 'Integer AND in range.'],
      ['{age:min(18)}  {age:max(60)}  {code:length(5)}  {id:guid}', 'Other constraints.'],
    ],
    write: [
      { q: 'Write <b>DepartmentController</b> with Details(string name) returning "Department Name = " + name, and the route "department" that accepts only alphabetic names at Department/Details/{name}.', a: K`
using Microsoft.AspNetCore.Mvc;

public class DepartmentController : Controller
{
    public IActionResult Details(string name)
    {
        return Content("Department Name = " + name);
    }
}

app.MapControllerRoute(
    name: "department",
    pattern: "Department/Details/{name:alpha}",
    defaults: new { controller = "Department", action = "Details" }
);` },
      { q: 'Write <b>AccountController</b> with Profile(string username) returning "Welcome " + username, and the route "account" accepting usernames of 3 to 10 characters at Account/Profile/{username}.', a: K`
using Microsoft.AspNetCore.Mvc;

public class AccountController : Controller
{
    public IActionResult Profile(string username)
    {
        return Content("Welcome " + username);
    }
}

app.MapControllerRoute(
    name: "account",
    pattern: "Account/Profile/{username:minlength(3):maxlength(10)}",
    defaults: new { controller = "Account", action = "Profile" }
);` },
      { q: 'Write the route "student" for Student/Details/{id} where id must be an <b>integer</b> AND between <b>1 and 100</b>.', a: K`
app.MapControllerRoute(
    name: "student",
    pattern: "Student/Details/{id:int:range(1,100)}",
    defaults: new { controller = "Student", action = "Details" }
);` },
      { q: 'Write the complete practical example <b>Program.cs</b>: builder, AddControllersWithViews, build, UseStaticFiles, UseRouting, route "studentDetails" (int, 1-100) and route "studentSearch" (alpha name), Run.', a: F('Program.cs')`
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.UseRouting();
app.MapControllerRoute(
    name: "studentDetails",
    pattern: "Student/Details/{id:int:range(1,100)}",
    defaults: new { controller = "Student", action = "Details" }
);
app.MapControllerRoute(
    name: "studentSearch",
    pattern: "Student/Search/{name:alpha}",
    defaults: new { controller = "Student", action = "Search" }
);
app.Run();` },
      { q: 'Write the practical example <b>StudentController</b> with Details(int id), Search(string name), ByAge(int age), each returning an interpolated Content message.', a: F('Controllers/StudentController.cs')`
using Microsoft.AspNetCore.Mvc;

public class StudentController : Controller
{
    public IActionResult Details(int id)
    {
        return Content($"Student ID: {id}");
    }

    public IActionResult Search(string name)
    {
        return Content($"Searching for student: {name}");
    }

    public IActionResult ByAge(int age)
    {
        return Content($"Student Age: {age}");
    }
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c3l5', t: 'Attribute routing: [Route], MapControllers, parameters', src: 'Chapter 3, pages 22-27',
    body: [`
<p><b>Attribute routing</b> defines URL patterns directly <b>above controllers and actions</b> using attributes: <code>[Route]</code>, <code>[HttpGet]</code>, <code>[HttpPost]</code>, <code>[HttpPut]</code>, <code>[HttpDelete]</code>. Instead of all routes in Program.cs.</p>
<h4>Enable it in Program.cs</h4>`,
F('Program.cs')`
var builder = WebApplication.CreateBuilder(args);
// Register MVC services
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();
// Enable Attribute Routing
app.MapControllers();
app.Run();`,
`<p><code>app.MapControllers()</code> enables attribute-routed controllers. You can use both styles together:</p>`,
K`
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");
app.MapControllers();`,
`<h4>[Route] at controller level + action level</h4><p>A controller-level <code>[Route("students")]</code> is a <b>prefix</b>. It does not give each action its own route: you must add action routes too.</p>`,
F('Controllers/StudentController.cs')`
[Route("students")]
public class StudentController : Controller
{
    [Route("")]
    public IActionResult Index()
    {
        return Content("Students List");
    }

    [Route("details")]
    public IActionResult Details()
    {
        return Content("Student Details");
    }

    [Route("about")]
    public IActionResult About()
    {
        return Content("About Students");
    }
}`,
`<p>Index → <code>/students</code> · Details → <code>/students/details</code> · About → <code>/students/about</code>.</p>
<h4>Route parameters</h4>`,
K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("{id}")]
    public IActionResult Details(int id)
    {
        return Content("Student ID = " + id);
    }
}`,
`<p><code>/students/5</code> → Student ID = 5. <code>{id}</code> is a URL variable passed to the <code>id</code> parameter (model binding).</p><h4>Multiple route parameters</h4>`,
K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("{id}/{department}")]
    public IActionResult Details(int id, string department)
    {
        return Content(
            $"Student ID: {id}, Department: {department}"
        );
    }
}`,
`<p><code>/students/10/CyberSecurity</code> → Student ID: 10, Department: CyberSecurity.</p>`],
    syntax: [
      ['app.MapControllers();', 'Enables attribute routing in Program.cs.'],
      ['[Route("students")]', 'Above the class: URL prefix.'],
      ['[Route("")]', 'Action at the prefix itself (/students).'],
      ['[Route("details")]', 'Action at /students/details.'],
      ['[HttpGet("{id}")]', 'GET + a parameter: /students/5'],
      ['[HttpGet("{id}/{department}")]', 'Two parameters.'],
    ],
    write: [
      { q: 'Write <b>Program.cs</b> for attribute routing: builder, AddControllersWithViews (comment), build, UseStaticFiles, UseRouting, UseAuthorization, MapControllers (comment), Run.', a: F('Program.cs')`
var builder = WebApplication.CreateBuilder(args);
// Register MVC services
builder.Services.AddControllersWithViews();
var app = builder.Build();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthorization();
// Enable Attribute Routing
app.MapControllers();
app.Run();` },
      { q: 'Write StudentController with prefix "students" and three actions: Index at /students, Details at /students/details, About at /students/about (returning "Students List", "Student Details", "About Students").', a: F('Controllers/StudentController.cs')`
[Route("students")]
public class StudentController : Controller
{
    [Route("")]
    public IActionResult Index()
    {
        return Content("Students List");
    }

    [Route("details")]
    public IActionResult Details()
    {
        return Content("Student Details");
    }

    [Route("about")]
    public IActionResult About()
    {
        return Content("About Students");
    }
}` },
      { q: 'Write StudentController with prefix "students" and a GET Details action at /students/{id}/{department} returning "Student ID: 10, Department: CyberSecurity" style text.', a: K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("{id}/{department}")]
    public IActionResult Details(int id, string department)
    {
        return Content(
            $"Student ID: {id}, Department: {department}"
        );
    }
}` },
    ]
  },
  /* ------------------------------------------------------------ */
  {
    id: 'c3l6', t: 'Attribute routing: optional, default values, constraints, combining', src: 'Chapter 3, pages 28-31',
    body: [`
<h4>Optional parameter: {id?} + int?</h4>`,
K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("details/{id?}")]
    public IActionResult Details(int? id)
    {
        if (id == null)
        {
            return Content("No Student ID Provided");
        }

        return Content("Student ID = " + id);
    }
}`,
`<div class="note"><code>{id?}</code> means the route parameter is optional. <code>int?</code> means the C# parameter can hold <b>null</b>. You need both.</div>
<p>/students/details → No Student ID Provided · /students/details/15 → Student ID = 15.</p>
<h4>Default value: {id=1}</h4>`,
K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("details/{id=1}")]
    public IActionResult Details(int id)
    {
        return Content("Student ID = " + id);
    }
}`,
`<p>/students/details → Student ID = 1 · /students/details/5 → 5.</p><h4>Constraints</h4>`,
K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("{id:int}")]
    public IActionResult Details(int id)
    {
        return Content("Student ID = " + id);
    }
}`,
`<p>/students/10 matches · /students/hello does not match.</p>`,
K`
[HttpGet("{id:int:min(1):max(100)}")]
public IActionResult Details(int id)
{
    return Content("Student ID = " + id);
}`,
`<h4>Combining controller and action routes</h4><p>The controller route is automatically joined with a <b>relative</b> action route.</p>`,
K`
[Route("university/students")]
public class StudentController : Controller
{
    [HttpGet]
    public IActionResult Index()
    {
        return Content("All Students");
    }

    [HttpGet("details/{id:int}")]
    public IActionResult Details(int id)
    {
        return Content("Student ID = " + id);
    }

    [HttpGet("department/{name}")]
    public IActionResult Department(string name)
    {
        return Content("Department = " + name);
    }
}`,
`<div class="tbl"><table><thead><tr><th>URL</th><th>Action</th></tr></thead><tbody>
<tr><td>/university/students</td><td>Index()</td></tr>
<tr><td>/university/students/details/10</td><td>Details(10)</td></tr>
<tr><td>/university/students/department/CyberSecurity</td><td>Department()</td></tr>
</tbody></table></div>`],
    syntax: [
      ['[HttpGet("details/{id?}")] public IActionResult Details(int? id)', 'Optional: ? in route AND int? in C#.'],
      ['if (id == null) { return Content("No Student ID Provided"); }', 'Handle the missing value.'],
      ['[HttpGet("details/{id=1}")]', 'Default value 1.'],
      ['[HttpGet("{id:int}")]', 'Integer only.'],
      ['[HttpGet("{id:int:min(1):max(100)}")]', '1 to 100.'],
      ['[Route("university/students")] + [HttpGet] + [HttpGet("details/{id:int}")]', 'Prefix + relative action routes.'],
    ],
    write: [
      { q: 'Write StudentController (prefix "students") with an <b>optional</b> id at details/{id}: return "No Student ID Provided" when id is null, else "Student ID = " + id.', a: K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("details/{id?}")]
    public IActionResult Details(int? id)
    {
        if (id == null)
        {
            return Content("No Student ID Provided");
        }

        return Content("Student ID = " + id);
    }
}` },
      { q: 'Write StudentController (prefix "students") where details/{id} has a <b>default value of 1</b>.', a: K`
[Route("students")]
public class StudentController : Controller
{
    [HttpGet("details/{id=1}")]
    public IActionResult Details(int id)
    {
        return Content("Student ID = " + id);
    }
}` },
      { q: 'Write a Details action whose attribute route accepts only integers from 1 to 100 using <b>min and max</b>.', a: K`
[HttpGet("{id:int:min(1):max(100)}")]
public IActionResult Details(int id)
{
    return Content("Student ID = " + id);
}` },
      { q: 'Write StudentController with prefix "university/students": Index (All Students), Details at details/{id:int}, Department at department/{name}.', a: K`
[Route("university/students")]
public class StudentController : Controller
{
    [HttpGet]
    public IActionResult Index()
    {
        return Content("All Students");
    }

    [HttpGet("details/{id:int}")]
    public IActionResult Details(int id)
    {
        return Content("Student ID = " + id);
    }

    [HttpGet("department/{name}")]
    public IActionResult Department(string name)
    {
        return Content("Department = " + name);
    }
}` },
    ]
  }
  ]
});
