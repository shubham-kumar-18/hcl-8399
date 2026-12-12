import com.hcl.Calc;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
public class CalcTest {
    @Test
    public void sumTest()
    {
        Calc obj = new Calc();
        int result = obj.sum(12, 13);
        assertEquals(25,result);

        int result2 = obj.sub(24,13);
        assertEquals(11,result2);
    }
    @Test
    public void mulTest()
    {
        Calc obj = new Calc();
        int result3 = obj.mul(5,5);
        assertEquals(25,result3);

    }







}
