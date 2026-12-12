package lab.shipping;

import java.math.BigDecimal;

public final class ShippingCalculator {
    public BigDecimal calculate(BigDecimal orderSubtotal, ShippingRule rule) {
        if (orderSubtotal.signum() < 0) {
            throw new IllegalArgumentException("Order subtotal cannot be negative");
        }
        return rule.costFor(orderSubtotal);
    }
}
