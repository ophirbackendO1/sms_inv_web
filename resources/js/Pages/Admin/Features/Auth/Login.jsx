import { BiShield } from "react-icons/bi";
import Button from "../../Components/Ui/Button";
import Card from "../../Components/Ui/Card";
import Field from "../../Components/Ui/Field";
import Input from "../../Components/Ui/Input";
import { useState } from "react";
import { LuEye, LuEyeOff } from "react-icons/lu";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false)

  const toggleShow = () => {
    setShowPassword(!showPassword)
  }

  return (
    <div className="h-screen bg-primary/10 flex items-center justify-center">

      <div className="w-full max-w-xl space-y-8">
        <div className="flex flex-col justify-center items-center">
          <div className="size-[75px] bg-primary text-primary-foreground flex items-center justify-center rounded-2xl shadow-xl">
            <BiShield size={37} />
          </div>
          <h2 className="text-2xl mt-4 font-semibold">Ophir Business Admin Dashboard</h2>
        </div>
        <Card
          title="Weclome back!"
          description="Verify yourself to access admin dashboard."
        >
          <form action="#" className="mt-4 flex flex-col gap-6">
            <Field
              label="Email"
              htmlFor="email"
              required>
              <Input
                name="email"
                id="email"
                placeholder="Enter your email." />
            </Field>

            <Field
              label="Password"
              htmlFor="password"
              show
              required>
              <div className="flex items-center gap-1">
                <Input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="Enter your password." />

                <Button variant="outline" type="button" onClick={toggleShow}>
                  {showPassword ? <LuEyeOff size={16} /> : <LuEye size={16} />}
                </Button>

              </div>
            </Field>

            <Button>Login</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}