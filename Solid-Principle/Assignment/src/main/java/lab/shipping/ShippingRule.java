package lab.shipping;

import java.math.BigDecimal;

@FunctionalInterface
public interface ShippingRule {
    BigDecimal costFor(BigDecimal orderSubtotal);
}
