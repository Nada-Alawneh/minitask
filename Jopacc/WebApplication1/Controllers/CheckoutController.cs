using System.Globalization;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

[Route("checkout")]
public class CheckoutController : Controller
{
    private readonly JoPaccPaymentService _paymentService;
    private readonly IWebHostEnvironment _environment;

    public CheckoutController(JoPaccPaymentService paymentService, IWebHostEnvironment environment)
    {
        _paymentService = paymentService;
        _environment = environment;
    }

    [HttpGet("")]
    public IActionResult Index()
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        return View(new CheckoutResult());
    }

    [HttpPost("start")]
    [ValidateAntiForgeryToken]
    public async Task<IActionResult> Start([FromForm] string? amount, CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        var result = new CheckoutResult { Amount = amount };
        bool validAmount = decimal.TryParse(amount, NumberStyles.AllowDecimalPoint,
            CultureInfo.InvariantCulture, out decimal total);

        if (!validAmount || total <= 0 || decimal.Round(total, 3) != total)
        {
            result.Error = "Enter a positive amount in JOD with up to three decimal places.";
            return View("Index", result);
        }

        var paymentAmount = new { amount = total, currency = "JOD" };
        var paymentData = new
        {
            groupHeader = new
            {
                batchBooking = "true",
                numberOfTrx = "1",
                paymentMethod = "DOMESTIC.CLIQ",
                totalTrxAmount = paymentAmount,
                batchPurpose = "PIS.IPS.Initiation.ecom"
            },
            instructionsInfo = new[]
            {
                new
                {
                    trxAmount = paymentAmount,
                    identifications = new { endToEnd = "STORE-" + Guid.NewGuid().ToString("N") },
                    remittanceInformation = new { unstructured = new[] { "Cosmetics Store sandbox order" } }
                }
            }
        };

        try
        {
            using var response = await _paymentService.InitiatePaymentAsync(paymentData, cancellationToken);
            result.MessageId = response.RootElement.GetProperty("messageId").GetString();
            result.Status = response.RootElement.GetProperty("totalResult").GetString();
            if (string.IsNullOrWhiteSpace(result.MessageId) || string.IsNullOrWhiteSpace(result.Status))
                throw new JsonException();
        }
        catch (Exception ex) when (ex is HttpRequestException or JsonException or KeyNotFoundException or TaskCanceledException)
        {
            result.Error = "Could not get the payment status from JoPACC Sandbox. Try again.";
            result.Status = null;
        }

        return View("Index", result);
    }

    [HttpGet("status/{messageId}")]
    public async Task<IActionResult> Status(string messageId, CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        try
        {
            using var response = await _paymentService.GetPaymentStatusAsync(messageId, cancellationToken);
            return Content(response.RootElement.GetRawText(), "application/json");
        }
        catch (HttpRequestException)
        {
            return StatusCode(502, new { error = "Unable to retrieve payment status." });
        }
    }
}

public class CheckoutResult
{
    public string? Amount { get; set; }
    public string? Status { get; set; }
    public string? MessageId { get; set; }
    public string? Error { get; set; }
}
