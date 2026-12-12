package lab.shipping;

import java.math.BigDecimal;

public final class StandardShipping implements ShippingRule {
    @Override
    public BigDecimal costFor(BigDecimal orderSubtotal) {

        return new BigDecimal("50.00");
    }
}
