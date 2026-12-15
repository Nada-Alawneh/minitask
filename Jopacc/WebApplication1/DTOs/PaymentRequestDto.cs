
using System.ComponentModel.DataAnnotations;

public class PaymentRequestDto
{
    [Required]
    public int CompanyId { get; set; }

    [Required]
    public int SubscriptionPlanId { get; set; }
}
