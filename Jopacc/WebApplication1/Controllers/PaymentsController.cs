
using Microsoft.AspNetCore.Mvc;
using System.Net.Http;
using System.Text.Json;

[ApiController]
[Route("api/payments")]
public class PaymentsController : ControllerBase
{
    private readonly JoPaccPaymentService _paymentService;
    private readonly IWebHostEnvironment _environment;

    public PaymentsController(
        JoPaccPaymentService paymentService,
        IWebHostEnvironment environment)
    {
        _paymentService = paymentService;
        _environment = environment;
    }

    // POST /api/payments/initiate
    [HttpPost("initiate")]
    public async Task<IActionResult> Initiate(
        [FromBody] JsonElement paymentData,
        CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        if (paymentData.ValueKind != JsonValueKind.Object)
            return BadRequest("Invalid payment JSON.");

        try
        {
            using var result =
                await _paymentService.InitiatePaymentAsync(
                    paymentData, cancellationToken);

            return Content(
                result.RootElement.GetRawText(),
                "application/json");
        }
        catch (HttpRequestException ex)
        {
            return GatewayError(ex);
        }
    }

    // GET /api/payments/status/{messageId}
    [HttpGet("status/{messageId}")]
    public async Task<IActionResult> GetStatus(
        string messageId,
        CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        try
        {
            using var result =
                await _paymentService.GetPaymentStatusAsync(
                    messageId, cancellationToken);

            return Content(
                result.RootElement.GetRawText(),
                "application/json");
        }
        catch (HttpRequestException ex)
        {
            return GatewayError(ex);
        }
    }

    // POST /api/payments/confirm
    [HttpPost("confirm")]
    public async Task<IActionResult> Confirm(
        [FromBody] JsonElement confirmationData,
        CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        if (confirmationData.ValueKind != JsonValueKind.Object)
            return BadRequest("Invalid confirmation JSON.");

        try
        {
            using var result =
                await _paymentService.ConfirmPaymentAsync(
                    confirmationData, cancellationToken);

            return Content(
                result.RootElement.GetRawText(),
                "application/json");
        }
        catch (HttpRequestException ex)
        {
            return GatewayError(ex);
        }
    }

    private IActionResult GatewayError(HttpRequestException ex)
    {
        return StatusCode(502, new
        {
            error = "JoPACC Sandbox request failed.",
            details = ex.Message
        });
    }
}
